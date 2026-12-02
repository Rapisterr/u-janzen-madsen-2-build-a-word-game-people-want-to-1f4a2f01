// Word Snake: mouse, touch and keyboard. Drag across touching tiles to trace
// the snake and let go to spell; or tap tiles one by one and press Enter (or
// the SPELL IT button). Esc clears, Backspace drops the last tile, H hints,
// S shuffles. One drag state, shared by the tile handler and the release.
import { canTrace, clearPath, startRound, submitPath, traceTile, untraceTile, useHint, useShuffle } from './world.js';
import { announce, render } from './render.js';

/**
 * Wire every control on the page to the world. Returns the tile handler
 * (index, 'down' | 'enter') for render.buildBoard.
 */
export function bindInput(world, onStateChange) {
  const drag = { active: false, moved: false };

  function refresh() {
    render(world);
    onStateChange();
  }

  function spell() {
    const result = submitPath(world);
    if (result !== null) announce(world.message);
    refresh();
  }

  function onTile(index, kind) {
    if (world.screen !== 'play') return;
    if (kind === 'down') {
      drag.active = true;
      drag.moved = false;
      // A tap on a tile that extends the path adds to it; any other tap
      // starts a fresh snake from that tile.
      if (!canTrace(world, index)) world.path = [];
      traceTile(world, index);
      refresh();
    } else if (kind === 'enter' && drag.active) {
      if (world.path.length > 0 && world.path[world.path.length - 1] !== index) drag.moved = true;
      traceTile(world, index);
      refresh();
    }
  }

  // A drag (the pointer crossed tiles) spells on release; a tap does not.
  window.addEventListener('pointerup', () => {
    if (world.screen === 'play' && drag.active && drag.moved && world.path.length > 0) spell();
    drag.active = false;
    drag.moved = false;
  });

  document.getElementById('spell-btn').addEventListener('click', spell);
  document.getElementById('clear-btn').addEventListener('click', () => {
    clearPath(world);
    refresh();
  });
  document.getElementById('hint-btn').addEventListener('click', () => {
    useHint(world);
    refresh();
  });
  document.getElementById('shuffle-btn').addEventListener('click', () => {
    useShuffle(world);
    refresh();
  });
  document.getElementById('play-btn').addEventListener('click', () => {
    startRound(world);
    announce('Round started. Ninety seconds — spell as many words as you can!');
    refresh();
  });
  document.getElementById('again-btn').addEventListener('click', () => {
    window.location.reload();
  });

  window.addEventListener('keydown', (event) => {
    if (world.screen !== 'play') {
      if ((event.key === 'Enter' || event.key === ' ') && world.screen === 'title') {
        event.preventDefault();
        startRound(world);
        refresh();
      }
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      spell();
    } else if (event.key === 'Escape') {
      clearPath(world);
      refresh();
    } else if (event.key === 'Backspace') {
      untraceTile(world);
      refresh();
    } else if (event.key === 'h' || event.key === 'H') {
      useHint(world);
      refresh();
    } else if (event.key === 's' || event.key === 'S') {
      useShuffle(world);
      refresh();
    }
  });

  return onTile;
}
