// Word Snake: the state of one round. No DOM here, so the rules can be
// tested on their own: deal, trace, spell, score, refill, win or lose.
import {
  GRID_SIZE, HINT_COST, HINT_SECONDS, LETTER_VALUES, MAX_COMBO,
  MAX_WORD, MIN_WORD, ROUND_SECONDS, SHUFFLE_COST, TARGET_SCORE,
} from './config.js';
import { makeRandom } from './random.js';
import { dealBoard, findWord, indexOf, isAdjacent, refillBoard, wordOfPath } from './grid.js';
import { WORDS } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** Score of one word: letter values plus a bonus for length, times the combo. */
export function scoreWord(word, combo) {
  let letters = 0;
  for (const letter of word) letters += LETTER_VALUES[letter] ?? 1;
  const lengthBonus = 3 * (word.length - MIN_WORD);
  return (letters + lengthBonus) * Math.min(Math.max(combo, 1), MAX_COMBO);
}

/** A fresh round, dealt from a seed. */
export function createWorld(seed = 1) {
  const random = makeRandom(seed);
  return {
    seed,
    random,
    screen: SCREEN_TITLE,
    board: dealBoard(random),
    path: [],
    timeLeft: ROUND_SECONDS,
    score: 0,
    streak: 0,
    found: [],
    best: null,
    message: 'Drag across touching letters to spell a word — then let go!',
    messageKind: 'info',
    hintPath: null,
    hintLeft: 0,
    shake: false,
    targetReached: false,
    hintsUsed: 0,
    shufflesUsed: 0,
    won: false,
    elapsed: 0,
  };
}

/** Start the round: title screen gives way to the board. */
export function startRound(world) {
  world.screen = SCREEN_PLAY;
  world.message = 'Find a word — 3 letters or more!';
  world.messageKind = 'info';
}

/** The word the traced path spells right now ('' when nothing traced). */
export function currentWord(world) {
  return world.path.length === 0 ? '' : wordOfPath(world.board, world.path);
}

/** Can this tile join the traced path? Next to the last tile, unused. */
export function canTrace(world, index) {
  if (world.screen !== SCREEN_PLAY) return false;
  if (world.path.includes(index)) return false;
  if (world.path.length === 0) return true;
  if (world.path.length >= MAX_WORD) return false;
  return isAdjacent(world.path[world.path.length - 1], index);
}

/** Add a tile to the traced path (no-op when it cannot join). */
export function traceTile(world, index) {
  if (canTrace(world, index)) {
    world.path.push(index);
    world.shake = false;
  }
}

/** Drop the last tile from the traced path. */
export function untraceTile(world) {
  world.path.pop();
}

/** Clear the traced path without scoring. */
export function clearPath(world) {
  world.path = [];
  world.shake = false;
}

/**
 * Spell the traced word. A real word scores, pops its tiles and drops fresh
 * letters in; a short or unknown word shakes the board and (for an unknown
 * word) breaks the combo streak.
 */
export function submitPath(world) {
  const word = currentWord(world);
  if (world.screen !== SCREEN_PLAY || word.length === 0) return null;
  if (word.length < MIN_WORD) {
    world.message = `"${word}" is too short — words need ${MIN_WORD} letters or more.`;
    world.messageKind = 'warn';
    world.shake = true;
    world.path = [];
    return { ok: false, reason: 'short', word };
  }
  if (!WORDS.has(word.toLowerCase())) {
    world.streak = 0;
    world.message = `"${word}" is not in the dictionary — try another path!`;
    world.messageKind = 'bad';
    world.shake = true;
    world.path = [];
    return { ok: false, reason: 'unknown', word };
  }
  const combo = Math.min(world.streak + 1, MAX_COMBO);
  const points = scoreWord(word, combo);
  world.streak = combo;
  world.score += points;
  world.found.push({ word, points });
  if (world.best === null || points > world.best.points) world.best = { word, points };
  const cleared = new Set(world.path);
  world.board = refillBoard(world.board, cleared, world.random);
  world.path = [];
  if (world.score >= TARGET_SCORE && !world.targetReached) {
    world.targetReached = true;
    world.message = `${word}! +${points} — TARGET REACHED! Keep going for a high score!`;
  } else if (combo > 1) {
    world.message = `${word}! +${points} — combo x${combo}!`;
  } else {
    world.message = `${word}! +${points}`;
  }
  world.messageKind = 'good';
  if (findWord(world.board, MIN_WORD) === null) {
    world.board = dealBoard(world.random);
    world.message += ' Fresh letters — no word was left!';
  }
  return { ok: true, word, points, combo };
}

/** Flash one findable word on the board, for a few points. */
export function useHint(world) {
  if (world.screen !== SCREEN_PLAY) return null;
  if (world.score < HINT_COST) {
    world.message = `A hint costs ${HINT_COST} points — you have ${world.score}.`;
    world.messageKind = 'warn';
    return null;
  }
  const found = findWord(world.board, MIN_WORD + 1) ?? findWord(world.board, MIN_WORD);
  if (found === null) {
    world.message = 'No word to hint at — shuffle instead!';
    world.messageKind = 'warn';
    return null;
  }
  world.score -= HINT_COST;
  world.hintsUsed += 1;
  world.hintPath = found.path;
  world.hintLeft = HINT_SECONDS;
  world.message = `Hint: a ${found.word.length}-letter word hides here (-${HINT_COST} pts).`;
  world.messageKind = 'info';
  return found;
}

/** Re-deal every letter, for a few points. */
export function useShuffle(world) {
  if (world.screen !== SCREEN_PLAY) return null;
  if (world.score < SHUFFLE_COST) {
    world.message = `A shuffle costs ${SHUFFLE_COST} points — you have ${world.score}.`;
    world.messageKind = 'warn';
    return null;
  }
  world.score -= SHUFFLE_COST;
  world.shufflesUsed += 1;
  world.board = dealBoard(world.random);
  world.path = [];
  world.hintPath = null;
  world.message = `Fresh letters! (-${SHUFFLE_COST} pts)`;
  world.messageKind = 'info';
  return true;
}

/** Advance the clock by dt seconds; the round ends at zero. */
export function stepWorld(world, dt) {
  if (world.screen !== SCREEN_PLAY) return;
  world.elapsed += dt;
  if (world.hintLeft > 0) {
    world.hintLeft = Math.max(0, world.hintLeft - dt);
    if (world.hintLeft === 0) world.hintPath = null;
  }
  world.timeLeft = Math.max(0, world.timeLeft - dt);
  if (world.timeLeft === 0) {
    world.screen = SCREEN_OVER;
    world.won = world.score >= TARGET_SCORE;
    world.path = [];
    world.hintPath = null;
  }
}

/** The longest word found this round ('' when none yet). */
export function longestWord(world) {
  let longest = '';
  for (const entry of world.found) {
    if (entry.word.length > longest.length) longest = entry.word;
  }
  return longest;
}

/** Row and column helpers for the renderer. */
export { GRID_SIZE, indexOf };
