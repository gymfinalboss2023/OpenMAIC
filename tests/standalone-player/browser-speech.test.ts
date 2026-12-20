import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ManifestAction } from '@/lib/export/classroom-zip-types';
import { estimateSpeechDurationMs } from '@/lib/choreography/timing';
import { SceneSequencer, type SequencerView } from '@/lib/standalone-player/playback/sequencer';
import { splitSentences } from '@/lib/standalone-player/playback/browser-speech';

const noop = () => Promise.resolve();

function ports(speak?: (text: string) => Promise<boolean>) {
  const views: SequencerView[] = [];
  const spoken: string[] = [];
  return {
    views,
    spoken,
    ports: {
      playAudio: () => Promise.resolve(false),
      playVideo: noop,
      sendWidgetMessage: () => {},
      onView: (view: SequencerView) => views.push(view),
      ...(speak
        ? {
            speak: (text: string) => {
              spoken.push(text);
              return speak(text);
            },
          }
        : {}),
    },
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('browser speech fallback', () => {
  it('speaks a line without audio and moves on as soon as the voice ends', async () => {
    const fake = ports(() => Promise.resolve(true));
    const sequencer = new SceneSequencer(fake.ports);
    const done = sequencer.play([
      { id: '1', type: 'speech', text: 'Prima frase. Seconda frase.' },
    ] as unknown as ManifestAction[]);
    await vi.advanceTimersByTimeAsync(0);
    await expect(done).resolves.toBe('completed');
    expect(fake.spoken).toEqual(['Prima frase. Seconda frase.']);
  });

  it('falls back to the reading timer when no voice can speak', async () => {
    const fake = ports(() => Promise.resolve(false));
    const sequencer = new SceneSequencer(fake.ports);
    let finished = false;
    void sequencer
      .play([{ id: '1', type: 'speech', text: 'Una frase.' }] as unknown as ManifestAction[])
      .then(() => (finished = true));
    await vi.advanceTimersByTimeAsync(estimateSpeechDurationMs('Una frase.') - 50);
    expect(finished).toBe(false);
    await vi.advanceTimersByTimeAsync(100);
    expect(finished).toBe(true);
  });

  it('splits a line into sentences', () => {
    expect(splitSentences('Uno. Due! Tre? Quattro: cinque')).toEqual([
      'Uno.',
      'Due!',
      'Tre?',
      'Quattro: cinque',
    ]);
  });
});
