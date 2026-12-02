// A tiny seeded random generator (mulberry32), so a screenshot seed always
// deals the same board and the same game always replays the same way.
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [0, max) from a generator. */
export function randomInt(random, max) {
  return Math.floor(random() * max);
}

/** Pick one item from an array with a generator. */
export function randomPick(random, items) {
  return items[randomInt(random, items.length)];
}
