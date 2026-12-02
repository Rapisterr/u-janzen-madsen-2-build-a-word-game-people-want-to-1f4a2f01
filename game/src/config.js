// Word Snake: the snake that eats words. All tuning in one place.
export const GRID_SIZE = 6;
export const ROUND_SECONDS = 90;
export const TARGET_SCORE = 120;
export const MIN_WORD = 3;
export const MAX_WORD = 7;
export const MAX_COMBO = 3;
export const HINT_COST = 10;
export const SHUFFLE_COST = 5;
export const HINT_SECONDS = 2;

// Scrabble-style letter values: rare letters are worth more.
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// The letter bag tiles are drawn from: English frequency, vowels plentiful
// so a board almost always holds a word.
export const LETTER_BAG =
  'AAAAAAAAA' + 'BB' + 'CC' + 'DDD' + 'EEEEEEEEEEEE' + 'FF' + 'GGG' +
  'HH' + 'IIIIIIIII' + 'J' + 'K' + 'LLLL' + 'MM' + 'NNNNNN' +
  'OOOOOOOO' + 'PP' + 'Q' + 'RRRRRR' + 'SSSSSS' + 'TTTTTT' +
  'UUUU' + 'VV' + 'WW' + 'X' + 'YY' + 'Z';

// The eight directions a snake may crawl: up, down, left, right, diagonals.
export const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];
