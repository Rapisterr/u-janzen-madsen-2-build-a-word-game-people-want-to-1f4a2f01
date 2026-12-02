// The letter board: dealing, gravity refill, and hunting for words in it.
import { DIRECTIONS, GRID_SIZE, LETTER_BAG, MAX_WORD } from './config.js';
import { randomInt } from './random.js';
import { WORDS } from './words.js';

/** Every prefix of every dictionary word, for pruning the hunt. */
const PREFIXES = new Set();
for (const word of WORDS) {
  for (let end = 1; end < word.length; end += 1) PREFIXES.add(word.slice(0, end));
}

/** The index of (row, col) in the flat board. */
export function indexOf(row, col) {
  return row * GRID_SIZE + col;
}

/** Row and column of a flat index. */
export function rowCol(index) {
  return [Math.floor(index / GRID_SIZE), index % GRID_SIZE];
}

/** Are two tiles neighbours (8 ways) on the board? */
export function isAdjacent(a, b) {
  const [ar, ac] = rowCol(a);
  const [br, bc] = rowCol(b);
  return Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1 && a !== b;
}

/** A random tile letter from the bag. */
export function randomLetter(random) {
  return LETTER_BAG[randomInt(random, LETTER_BAG.length)];
}

/** Deal a fresh board that holds at least one word (re-deal, up to 50 times). */
export function dealBoard(random) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const board = [];
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) board.push(randomLetter(random));
    if (findWord(board, 3) !== null) return board;
  }
  // Extremely unlikely: fall back to a board seeded with a known word.
  const board = [];
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) board.push(randomLetter(random));
  const seed = 'SNAKE'.split('');
  for (let i = 0; i < seed.length; i += 1) board[i] = seed[i];
  return board;
}

/**
 * Hunt the board for a word: depth-first through neighbouring tiles, pruning
 * on dictionary prefixes. Prefers the longest word, then the earliest found.
 * `minLength` is the shortest word to accept. Returns { word, path } or null.
 */
export function findWord(board, minLength = 3) {
  let best = null;
  const used = new Array(board.length).fill(false);
  const path = [];

  function search(index, letters) {
    if (letters.length >= minLength && WORDS.has(letters)) {
      if (best === null || letters.length > best.word.length) {
        best = { word: letters, path: [...path] };
      }
    }
    if (letters.length >= MAX_WORD) return;
    if (!PREFIXES.has(letters) && letters.length > 0 && !WORDS.has(letters)) return;
    for (const [dr, dc] of DIRECTIONS) {
      const [row, col] = rowCol(index);
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE) continue;
      const next = indexOf(nr, nc);
      if (used[next]) continue;
      used[next] = true;
      path.push(next);
      search(next, letters + board[next].toLowerCase());
      path.pop();
      used[next] = false;
    }
  }

  for (let start = 0; start < board.length; start += 1) {
    used[start] = true;
    path.push(start);
    // The board spells in capitals; the dictionary reads lowercase.
    search(start, board[start].toLowerCase());
    path.pop();
    used[start] = false;
    if (best !== null && best.word.length >= MAX_WORD) break;
  }
  return best;
}

/**
 * Drop the letters above each cleared tile down and deal fresh letters in
 * from the top. `cleared` is a set of flat indices. Returns the new board.
 */
export function refillBoard(board, cleared, random) {
  const next = [...board];
  for (let col = 0; col < GRID_SIZE; col += 1) {
    let write = GRID_SIZE - 1;
    for (let row = GRID_SIZE - 1; row >= 0; row -= 1) {
      const index = indexOf(row, col);
      if (!cleared.has(index)) {
        next[indexOf(write, col)] = board[index];
        write -= 1;
      }
    }
    for (let row = write; row >= 0; row -= 1) {
      next[indexOf(row, col)] = randomLetter(random);
    }
  }
  return next;
}

/** The word spelled by a path of tile indices on a board. */
export function wordOfPath(board, path) {
  return path.map((index) => board[index]).join('');
}
