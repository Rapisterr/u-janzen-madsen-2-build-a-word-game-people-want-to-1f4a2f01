// The screenshot scenes behind ?shot=start|play|score|end. Each one plays the
// real rules forward from a fresh board for a fixed number of words, steered
// by the same word hunt the Hint button uses, so every frame is what a real
// round looks like and the same seed always gives the same frame.
import { MIN_WORD } from './config.js';
import { findWord } from './grid.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, startRound, stepWorld, submitPath, traceTile } from './world.js';

/** Play one word: hunt it, trace it, spell it. Returns the result or null. */
function playOneWord(world) {
  const found = findWord(world.board, MIN_WORD);
  if (found === null) return null;
  for (const index of found.path) traceTile(world, index);
  return submitPath(world);
}

/** Trace a word and leave it on the board, unsubmitted, for the camera. */
function traceOneWord(world) {
  const found = findWord(world.board, MIN_WORD + 1) ?? findWord(world.board, MIN_WORD);
  if (found === null) return null;
  for (const index of found.path) traceTile(world, index);
  return found;
}

/**
 * Set `world` to the named scene (play, score or end; any other name is the
 * title screen) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    startRound(world);
    for (let i = 0; i < 3; i += 1) playOneWord(world);
    traceOneWord(world);
    world.timeLeft = 52;
    return SCREEN_PLAY;
  }
  if (name === 'score') {
    startRound(world);
    for (let i = 0; i < 5; i += 1) playOneWord(world);
    world.timeLeft = 61;
    return SCREEN_PLAY;
  }
  if (name === 'end') {
    startRound(world);
    for (let i = 0; i < 9; i += 1) playOneWord(world);
    world.timeLeft = 0.1;
    stepWorld(world, 0.1);
    return SCREEN_OVER;
  }
  return SCREEN_TITLE;
}
