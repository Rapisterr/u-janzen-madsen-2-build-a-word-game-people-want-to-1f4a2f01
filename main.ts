// Word Snake — hand-in program (make.fun entry 1).
//
// This program is the entrypoint of the repository. It gathers the finished
// game and its screenshots and hands them in as one directory:
//
//   * game/        — the playable game, static files only, served as-is.
//   * screenshots/ — four JPEG renders of the game, taken in a browser.
//   * dossier.json — the dossier the kit library writes from those two.
//
// It runs on Node 22 with nothing installed: only the standard library and
// the kit's own dossier library under vendor/ are used. In the grader the
// output directory is /output; outside the grader the MAKEFUN_OUTPUT_DIR
// environment variable can point somewhere else instead. The result is fully
// deterministic: the same repository always hands in the same bytes, because
// the dossier is a pure function of the files under game/ and screenshots/.
//
// Usage: node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is the directory this file lives in.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// The grader hands us a writable /output; a local run may override it.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the bounty's gate applies to the dossier. They are passed here so
// this program fails in the same places the gate would, instead of handing in
// a dossier the gate then refuses.
const dossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
};

/**
 * Copy one directory tree into the output directory, creating the target
 * first. Every file and subdirectory comes along, unchanged.
 */
function copyTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  cpSync(sourceDir, targetDir, { recursive: true });
}

/**
 * Hand the game in: lay game/ and screenshots/ out in the output directory,
 * then write the dossier the kit library builds from them.
 */
function handIn(): void {
  // Start from an empty output directory so a stale file from an earlier run
  // can never leak into what is handed in.
  if (existsSync(outputDir)) {
    rmSync(outputDir, { recursive: true, force: true });
  }
  mkdirSync(outputDir, { recursive: true });

  copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
  copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

  const dossier = buildDossier(outputDir, dossierCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

handIn();
