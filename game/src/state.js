// The game's state, with no drawing and no browser in it: which scene is shown, what the
// player carries, which steps of the errand are done, and what line is showing. The world
// module owns the rules that change it; the renderer only paints it.
import { ITEM_FLASK, ITEM_KEY, ITEM_MATCHES } from './config.js';

export const SCENE_CLIFF = 'cliff';
export const SCENE_INSIDE = 'inside';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** The three steps of Mara's errand, in story order. */
export function createGameState() {
  return {
    scene: SCENE_CLIFF,
    screen: SCREEN_TITLE,
    // Progress flags the NPC remembers: every line Bram speaks reads these.
    hasKey: false,
    doorOpen: false,
    hasFlask: false,
    lanternOiled: false,
    hasMatches: false,
    lanternLit: false,
    // What the player is carrying, as item ids in inventory order.
    inventory: [],
    // The selected inventory item, or null when the hand is empty.
    selected: null,
    // The dialogue line on screen: { speaker, text }.
    dialogue: { speaker: 'Mara', text: 'The lighthouse lamp is dark, and night is coming. I have to light it before the ships reach the rocks.' },
    // A short-lived toast under the dialogue, for pickup confirmations.
    toast: '',
    toastUntil: 0,
    // Hovered hotspot id, for the glow and the cursor; set by input, read by render.
    hover: null,
    // Seconds since the scene opened, for pulsing glows and drifting waves.
    time: 0,
    // Whether the lamp beam is sweeping (the ending).
    beamAngle: 0,
    muted: false,
  };
}

/** Reset a fresh game, keeping nothing from the last run. */
export function resetGame(state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  state.screen = SCREEN_PLAY;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at !== -1) state.inventory.splice(at, 1);
  if (state.selected === id) state.selected = null;
}

/** How far along the errand the player is: 0 before the key, 3 when the lamp is lit. */
export function errandStep(state) {
  if (state.lanternLit) return 3;
  if (state.lanternOiled) return 2;
  if (state.doorOpen) return 1;
  return 0;
}

export { ITEM_FLASK, ITEM_KEY, ITEM_MATCHES };
