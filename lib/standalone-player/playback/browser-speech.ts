/**
 * Narration for lines that ship without an audio file: the browser's own
 * speech synthesis (Web Speech API) reads the caption aloud, so an export made
 * without a TTS provider still talks. Opt-in through the player config.
 *
 * - The voice is the best local voice for the configured language; with no
 *   voice for it, `speak` resolves `false` and the reading timer paces the line.
 * - Lines are spoken sentence by sentence: Chromium stops long utterances
 *   after ~15 s, and pause/resume (cancel and restart the current sentence)
 *   stays close to where the learner stopped.
 * - Like narration audio, the first utterance must start inside a user
 *   gesture on WebKit: {@link BrowserSpeech.prime} runs from the Play click.
 */
import type { StepControl } from './pause-gate';

/** Preferred voice names, best first (macOS/iOS, Windows, Chrome). */
const PREFERRED_VOICES = [/premium|enhanced|natural|neural/i, /alice|federica|elsa|google/i];

export function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [text];
  return parts.map((part) => part.trim()).filter(Boolean);
}

export class BrowserSpeech {
  private voice: SpeechSynthesisVoice | null = null;
  private readonly synth: SpeechSynthesis | null;

  constructor(private readonly lang: string) {
    this.synth =
      typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.pickVoice();
    this.synth?.addEventListener?.('voiceschanged', () => this.pickVoice());
  }

  private pickVoice(): void {
    if (!this.synth) return;
    const base = this.lang.toLowerCase().split('-')[0];
    const voices = this.synth
      .getVoices()
      .filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(base));
    if (voices.length === 0) return;
    const exact = voices.filter(
      (v) => v.lang.toLowerCase().replace('_', '-') === this.lang.toLowerCase(),
    );
    const pool = exact.length ? exact : voices;
    this.voice =
      PREFERRED_VOICES.map((re) => pool.find((v) => re.test(v.name) && v.localService)).find(
        Boolean,
      ) ??
      PREFERRED_VOICES.map((re) => pool.find((v) => re.test(v.name))).find(Boolean) ??
      pool.find((v) => v.localService) ??
      pool[0];
  }

  /** Call from inside the Play click handler (a user gesture). */
  prime(): void {
    if (!this.synth) return;
    try {
      this.synth.cancel();
      const silent = new SpeechSynthesisUtterance(' ');
      silent.volume = 0;
      this.synth.speak(silent);
    } catch {
      // Best effort: a refused voice falls back to the reading timer.
    }
  }

  stop(): void {
    this.synth?.cancel();
  }

  speak(text: string, control: StepControl): Promise<boolean> {
    const synth = this.synth;
    if (!synth) return Promise.resolve(false);
    if (!this.voice) this.pickVoice();
    const voice = this.voice;
    if (!voice || control.signal.aborted) return Promise.resolve(false);
    const sentences = splitSentences(text);
    return new Promise<boolean>((resolve) => {
      let index = 0;
      let spokeAny = false;
      let settled = false;
      let current: SpeechSynthesisUtterance | null = null;
      const finish = (result: boolean) => {
        if (settled) return;
        settled = true;
        unsubscribe();
        control.signal.removeEventListener('abort', onAbort);
        current = null;
        resolve(result);
      };
      const next = () => {
        if (settled || control.gate.paused) return;
        if (index >= sentences.length) return finish(true);
        const utterance = new SpeechSynthesisUtterance(sentences[index]);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = 1.02;
        utterance.onstart = () => {
          spokeAny = true;
        };
        utterance.onend = () => {
          if (current !== utterance) return;
          index += 1;
          next();
        };
        utterance.onerror = (event) => {
          if (current !== utterance) return;
          // A cancel from pause/abort is expected; anything else ends the line
          // (paced by the reading timer if nothing was spoken yet).
          if (event.error === 'interrupted' || event.error === 'canceled') return;
          finish(spokeAny);
        };
        current = utterance;
        synth.speak(utterance);
      };
      const onAbort = () => {
        current = null;
        synth.cancel();
        finish(true);
      };
      const unsubscribe = control.gate.subscribe((paused) => {
        if (paused) {
          current = null;
          synth.cancel();
        } else {
          next();
        }
      });
      control.signal.addEventListener('abort', onAbort, { once: true });
      synth.cancel();
      next();
    });
  }
}
