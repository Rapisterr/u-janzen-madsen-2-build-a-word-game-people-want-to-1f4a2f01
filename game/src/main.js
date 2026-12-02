// Word Snake: boot the game. ?seed=N deals a board; ?shot=start|play|score|end
// stages a screenshot scene instead of the title screen.
import { createWorld, stepWorld, SCREEN_PLAY } from './world.js';
import { buildBoard, render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot') ?? '';

const world = createWorld(seed);
const onTile = bindInput(world, () => {});
buildBoard(onTile);
if (shot !== '') stageShot(shot, world);
render(world);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (world.screen === SCREEN_PLAY) {
    stepWorld(world, dt);
    render(world);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
