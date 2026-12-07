// A tiny deterministic random generator (mulberry32), so the same seed always paints the same
// sky, stars and waves. The game never needs real randomness, only a seeded shuffle of the
// scenery; gameplay itself is fully deterministic.
export function createRandom(seed) {
  let value = seed >>> 0;
  return function random() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
