// Word Snake: everything the player sees, drawn into the page's DOM.
// The board is 36 tile buttons; the traced snake path lights up tile by tile.
import { GRID_SIZE, ROUND_SECONDS, TARGET_SCORE } from './config.js';
import { currentWord, longestWord } from './world.js';
import { rowCol } from './grid.js';

let tiles = [];
let lastBoard = '';

/** Build the tile buttons once, inside #board. */
export function buildBoard(onTile) {
  const board = document.getElementById('board');
  board.innerHTML = '';
  tiles = [];
  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.dataset.index = String(index);
    tile.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      onTile(index, 'down');
    });
    tile.addEventListener('pointerenter', () => onTile(index, 'enter'));
    board.appendChild(tile);
    tiles.push(tile);
  }
}

/** Paint the whole page from the world: board, score, timer, word, message. */
export function render(world) {
  const boardKey = world.board.join('');
  if (boardKey !== lastBoard) {
    for (let index = 0; index < tiles.length; index += 1) {
      tiles[index].textContent = world.board[index];
    }
    lastBoard = boardKey;
  }

  const pathSet = new Set(world.path);
  const hintSet = new Set(world.hintPath ?? []);
  for (let index = 0; index < tiles.length; index += 1) {
    const tile = tiles[index];
    tile.classList.toggle('traced', pathSet.has(index));
    tile.classList.toggle('hinted', hintSet.has(index));
    tile.classList.toggle('last', world.path.length > 0 && world.path[world.path.length - 1] === index);
    const [row, col] = rowCol(index);
    tile.classList.toggle('odd', (row + col) % 2 === 1);
  }

  const board = document.getElementById('board');
  board.classList.toggle('shake', world.shake);

  document.getElementById('score').textContent = String(world.score);
  document.getElementById('target').textContent = String(TARGET_SCORE);
  const seconds = Math.ceil(world.timeLeft);
  document.getElementById('timer-text').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  document.getElementById('timer-bar').style.width = `${(world.timeLeft / ROUND_SECONDS) * 100}%`;
  document.getElementById('timer-bar').classList.toggle('low', world.timeLeft <= 15);
  const combo = document.getElementById('combo');
  combo.textContent = world.streak > 1 ? `COMBO x${world.streak}` : 'COMBO x1';
  combo.classList.toggle('hot', world.streak > 1);
  document.getElementById('words-count').textContent = String(world.found.length);

  const word = currentWord(world);
  const wordBar = document.getElementById('word-bar');
  wordBar.textContent = word === '' ? 'Trace letters to spell a word…' : word;
  wordBar.classList.toggle('empty', word === '');

  const message = document.getElementById('message');
  message.textContent = world.message;
  message.className = `message ${world.messageKind}`;

  const found = document.getElementById('found-list');
  const recent = world.found.slice(-6).reverse();
  found.innerHTML = recent.length === 0
    ? '<li class="none">No words yet — your finds land here.</li>'
    : recent.map((entry) => `<li><b>${entry.word}</b><span>+${entry.points}</span></li>`).join('');

  document.getElementById('spell-btn').disabled = word.length < 3 || world.screen !== 'play';
  document.getElementById('hint-btn').disabled = world.screen !== 'play';
  document.getElementById('shuffle-btn').disabled = world.screen !== 'play';

  document.getElementById('title-screen').hidden = world.screen !== 'title';
  document.getElementById('over-screen').hidden = world.screen !== 'over';
  if (world.screen === 'over') renderOver(world);
}

/** Fill in the end-of-round screen: win or lose, and the round's numbers. */
function renderOver(world) {
  document.getElementById('over-title').textContent = world.won ? 'WORD MASTER!' : "TIME'S UP!";
  document.getElementById('over-sub').textContent = world.won
    ? `You beat the ${TARGET_SCORE}-point target — the snake is full!`
    : `You needed ${TARGET_SCORE} points — the snake is still hungry.`;
  document.getElementById('over-score').textContent = String(world.score);
  document.getElementById('over-words').textContent = String(world.found.length);
  document.getElementById('over-best').textContent = world.best === null ? '—' : `${world.best.word} (+${world.best.points})`;
  document.getElementById('over-longest').textContent = longestWord(world) === '' ? '—' : longestWord(world);
  document.getElementById('over-target').textContent = String(TARGET_SCORE);
}

/** Announce a line to screen readers. */
export function announce(text) {
  document.getElementById('status').textContent = text;
}
