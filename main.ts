// Turkey on the Run is a 75-second Thanksgiving escape: jump, flap, slide and dash from the
// barnyard through the corn maze and pumpkin patch to the farmhouse kitchen, then reach the forest.
// Close calls regrow tail feathers; spending a full trio starts an invincible, obstacle-smashing dash.
// Pumpkin pies interrupt the chase, and finishing the run unlocks endless mode.
//
// Deterministic gallery views live at ?shot=start|play|kitchen|end&seed=1, as listed in shots.json.
// This Node 22 entry checks the game entry point and screenshot set, copies game/ and screenshots/
// to /output, and uses the vendored make.fun library to write the judge's dossier.json.
// Play locally with `node serve.ts` at http://localhost:8080. For another output location:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameEntry = join(here, 'game', 'index.html');
if (!existsSync(gameEntry) || !statSync(gameEntry).isFile()) {
  throw new Error('Submission check failed: game/index.html is missing or is not a file.');
}

const screenshotDirectory = join(here, 'screenshots');
const screenshotNames = existsSync(screenshotDirectory)
  ? readdirSync(screenshotDirectory).filter((name) => /\.(?:png|jpe?g)$/i.test(name))
  : [];
if (screenshotNames.length < 3 || screenshotNames.length > 4) {
  throw new Error(`Submission check failed: expected 3 or 4 PNG/JPEG images in screenshots/, found ${screenshotNames.length}.`);
}
for (const name of screenshotNames) {
  const path = join(screenshotDirectory, name);
  const stats = statSync(path);
  if (!stats.isFile()) throw new Error(`Submission check failed: screenshots/${name} is not a file.`);
  if (stats.size > 262144) {
    throw new Error(`Submission check failed: screenshots/${name} is ${stats.size} bytes; the limit is 262144 bytes.`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
