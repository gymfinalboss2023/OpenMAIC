/**
 * Builds the five GRF lessons into:
 *  - dist/<slug>.maic.zip  → import in OpenMAIC ("Import classroom")
 *  - dist/<slug>.html      → offline player, opens in any browser
 *
 * Run from the repo root (after `pnpm build:standalone-player`):
 *   pnpm exec vitest run --config examples/grf-gestion-riesgos/vitest.config.ts
 * (LESSONS=tema1,tema3 to build only some of them)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import JSZip from 'jszip';
import { test } from 'vitest';
import { assembleStandaloneHtml } from '@/lib/export/standalone-html/assemble';
import { prepareStandaloneManifest } from '@/lib/export/standalone-html/prepare-manifest';
import {
  STANDALONE_PLAYER_ASSETS,
  type StandalonePlayerStrings,
} from '@/lib/export/standalone-html/contract';
import type { ClassroomManifest } from '@/lib/export/classroom-zip-types';
// @ts-expect-error plain JS authoring kit
import { buildManifest } from './kit.mjs';

const here = __dirname;
const root = join(here, '..', '..');
const out = join(here, 'dist');
mkdirSync(out, { recursive: true });

const STRINGS: StandalonePlayerStrings = {
  previous: 'Indietro',
  next: 'Avanti',
  scenes: 'Scene',
  fullscreen: 'Schermo intero',
  exitFullscreen: 'Esci da schermo intero',
  emptyClassroom: 'Questa lezione non ha scene.',
  unsupportedScene: 'Questa scena non è disponibile offline.',
  interactiveTitle: 'Scena interattiva',
  interactiveMoreBelow: 'Continua sotto',
  videoUnavailable: 'Video non incluso offline',
  quizSubmit: 'Correggi',
  quizRetry: 'Riprova',
  quizScore: 'Punteggio',
  quizCorrect: 'Corretto',
  quizIncorrect: 'Sbagliato',
  quizCorrectAnswer: 'Risposta corretta',
  quizExplanation: 'Giustificazione',
  quizReferenceAnswer: 'Risposta modello',
  quizNoReferenceAnswer: 'Nessuna risposta modello per questa domanda.',
  quizAnswerPlaceholder: 'Scrivi la tua risposta...',
  quizMultipleHint: 'Seleziona tutte le risposte corrette',
  pblScenario: 'Scenario',
  pblGoal: 'Obiettivo',
  pblYourRole: 'Il tuo ruolo',
  pblCharacters: 'Personaggi',
  pblLearningObjective: 'Obiettivo di apprendimento',
  pblMilestones: 'Tappe',
  pblOnlineOnly: 'Disponibile solo nella classe online.',
  pblContinueOnline: 'Continua online',
  play: 'Play',
  pause: 'Pausa',
  playbackStart: 'Avvia la lezione',
  playbackContinue: 'Continua',
  captions: 'Sottotitoli',
  discussionTitle: 'Discussione',
  discussionContinueOnline: 'Discuti nella classe online',
  discussionDismiss: 'Chiudi',
  linkedFilesUnavailable: 'Alcuni file non sono stati caricati.',
  scriptRequired:
    'Questa lezione richiede JavaScript: aprila in un browser (Chrome, Safari, Firefox).',
  startFailed: 'La lezione non è partita: prova con un altro browser.',
};

const playerScript = readFileSync(join(root, 'public', STANDALONE_PLAYER_ASSETS.script), 'utf8');
const playerStyle = readFileSync(join(root, 'public', STANDALONE_PLAYER_ASSETS.style), 'utf8');

const slugs = process.env.LESSONS
  ? process.env.LESSONS.split(',')
  : ['tema1', 'tema2', 'tema3', 'tema4', 'tema5'];

async function main() {
  for (const slug of slugs) {
    const mod = await import(pathToFileURL(join(here, 'lessons', `${slug}.mjs`)).href);
    const manifest = buildManifest(mod.default) as ClassroomManifest;
    const base = mod.default.file as string;

    const zip = new JSZip();
    zip.file('manifest.json', JSON.stringify(manifest, null, 2));
    const zipBytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    writeFileSync(join(out, `${base}.maic.zip`), zipBytes);
    writeFileSync(
      join(here, 'lessons', `${slug}.manifest.json`),
      JSON.stringify(manifest, null, 2),
    );

    const prepared = prepareStandaloneManifest(manifest, { dataUris: new Map() } as never);
    if (prepared.unresolved.length) console.warn(slug, 'unresolved media', prepared.unresolved);
    const html = assembleStandaloneHtml({
      manifest: prepared.manifest,
      config: { strings: STRINGS },
      playerScript,
      playerStyle,
      lang: 'it',
    });
    writeFileSync(join(out, `${base}.html`), html);
    console.log(
      `${slug}: ${manifest.scenes.length} scene → ${base}.html (${(html.length / 1024).toFixed(0)} KB)`,
    );
  }
}
test('build GRF lessons', main);
