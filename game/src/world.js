// The game's rules and state changes, with no drawing and no browser in it: the scenes, their
// hotspots, and what each click does. A click always answers at once — a line, a pickup, a scene
// change, or a hint — so the game can never leave the player waiting or soft-locked.
import { DIALOGUE, INVENTORY, ITEM_FLASK, ITEM_KEY, ITEM_MATCHES } from './config.js';
import { bramLine, ENDING_LINE, lookLine, wrongUseLine } from './dialogue.js';
import { giveItem, hasItem, SCENE_CLIFF, SCENE_INSIDE, SCREEN_END, SCREEN_PLAY } from './state.js';

/**
 * The hotspots of each scene: id, label, rect in logical pixels, and a short verb the cursor
 * and the label under it show. A hotspot glows when hovered and always answers a click.
 */
export const HOTSPOTS = {
  [SCENE_CLIFF]: [
    { id: 'lighthouse-door', label: 'Lighthouse door', verb: 'Open', x: 872, y: 330, width: 96, height: 190 },
    { id: 'garden-lantern', label: 'Garden lantern', verb: 'Light', x: 556, y: 372, width: 88, height: 148 },
    { id: 'flower-pot', label: 'Flower pot', verb: 'Look under', x: 296, y: 452, width: 96, height: 68 },
    { id: 'cottage-window', label: 'Cottage window', verb: 'Look in', x: 108, y: 372, width: 116, height: 84 },
    { id: 'bram', label: 'Old Bram', verb: 'Talk', x: 1000, y: 408, width: 104, height: 112 },
  ],
  [SCENE_INSIDE]: [
    { id: 'oil-shelf', label: 'Oil shelf', verb: 'Take', x: 180, y: 260, width: 220, height: 110 },
    { id: 'oil-barrel', label: 'Oil barrel', verb: 'Look', x: 880, y: 360, width: 140, height: 160 },
    { id: 'stairs-down', label: 'Stairs down', verb: 'Go outside', x: 520, y: 380, width: 240, height: 140 },
    { id: 'lamp-room-window', label: 'Lamp room window', verb: 'Look out', x: 540, y: 140, width: 200, height: 120 },
  ],
};

/** The hotspot at logical point (x, y) in the current scene, or null. */
export function hotspotAt(state, x, y) {
  if (state.screen !== SCREEN_PLAY) return null;
  if (y >= DIALOGUE.y) return null;
  for (const spot of HOTSPOTS[state.scene]) {
    if (x >= spot.x && x < spot.x + spot.width && y >= spot.y && y < spot.y + spot.height) return spot;
  }
  return null;
}

/** The inventory slot at logical point (x, y), or null. Slots start 120px into the strip, the
 * same origin the renderer draws them from. */
export function inventorySlotAt(state, x, y) {
  if (state.screen !== SCREEN_PLAY) return null;
  if (y < INVENTORY.y || y >= INVENTORY.y + INVENTORY.height) return null;
  const relX = x - INVENTORY.x - 120;
  const stride = INVENTORY.slot + INVENTORY.gap;
  const index = Math.floor(relX / stride);
  if (index < 0 || index >= state.inventory.length) return null;
  if (relX - index * stride > INVENTORY.slot) return null;
  return state.inventory[index];
}

/** What the game says when Mara looks out of the lamp room window. */
function windowLine(state) {
  if (state.lanternLit) return 'From the lamp room window, the beam sweeps the sea and the ships turn toward home.';
  return 'From the lamp room window, the grey sea stretches to the horizon. Out there, the ships are waiting for our light.';
}

function setDialogue(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function toast(state, text) {
  state.toast = text;
  state.toastUntil = state.time + 3;
}

/**
 * Apply one click at logical point (x, y). Returns one of 'click', 'pickup', 'success',
 * 'door' or 'scene' so the caller can play the matching sound. Every branch sets a dialogue
 * line, so a click never answers with silence.
 */
export function applyClick(state, x, y) {
  if (state.screen === SCREEN_END) {
    // Clicking the ending screen starts a new errand.
    return 'restart';
  }
  // The mute toggle lives in the top-right corner.
  if (x >= 1208 && x < 1256 && y >= 12 && y < 60) {
    state.muted = !state.muted;
    return 'click';
  }
  // Inventory: click an item to pick it up in the hand, click again to put it down.
  const item = inventorySlotAt(state, x, y);
  if (item !== null) {
    state.selected = state.selected === item ? null : item;
    setDialogue(state, 'Mara', state.selected === null
      ? 'I put it away for now.'
      : `I hold the ${item === ITEM_KEY ? 'brass key' : item === ITEM_FLASK ? 'oil flask' : 'matches'} in my hand.`);
    return 'click';
  }
  const spot = hotspotAt(state, x, y);
  if (spot === null) {
    setDialogue(state, 'Mara', 'Nothing there but the evening and the sea. Let me look at what matters — the lighthouse, the lantern, the garden.');
    return 'click';
  }
  return applyHotspot(state, spot);
}

function applyHotspot(state, spot) {
  switch (spot.id) {
    case 'flower-pot': {
      if (!state.hasKey) {
        state.hasKey = true;
        giveItem(state, ITEM_KEY);
        setDialogue(state, 'Mara', lookLine(state, 'flower-pot'));
        toast(state, 'Picked up: Brass Key');
        return 'pickup';
      }
      setDialogue(state, 'Mara', lookLine(state, 'flower-pot'));
      return 'click';
    }
    case 'cottage-window': {
      if (!state.hasMatches) {
        state.hasMatches = true;
        giveItem(state, ITEM_MATCHES);
        setDialogue(state, 'Mara', lookLine(state, 'cottage-window'));
        toast(state, 'Picked up: Matches');
        return 'pickup';
      }
      setDialogue(state, 'Mara', lookLine(state, 'cottage-window'));
      return 'click';
    }
    case 'lighthouse-door': {
      if (state.doorOpen) {
        state.scene = SCENE_INSIDE;
        setDialogue(state, 'Mara', 'Inside, the lighthouse smells of oil and old wood. The stairs climb up to the lamp room.');
        return 'scene';
      }
      if (state.selected === ITEM_KEY || state.hasKey) {
        state.doorOpen = true;
        state.scene = SCENE_INSIDE;
        setDialogue(state, 'Mara', lookLine(state, 'lighthouse-door'));
        toast(state, 'The lighthouse door is open');
        return 'door';
      }
      setDialogue(state, 'Mara', lookLine(state, 'lighthouse-door'));
      return 'click';
    }
    case 'garden-lantern': {
      if (state.lanternLit) {
        setDialogue(state, 'Mara', lookLine(state, 'garden-lantern'));
        return 'click';
      }
      if (state.selected === ITEM_FLASK && !state.lanternOiled) {
        state.lanternOiled = true;
        setDialogue(state, 'Mara', 'I pour the oil into the lantern, slow and careful. The wick drinks it up. Now it only needs a spark.');
        toast(state, 'The lantern is oiled');
        return 'pickup';
      }
      if (state.selected === ITEM_MATCHES && state.lanternOiled) {
        state.lanternLit = true;
        state.screen = SCREEN_END;
        state.dialogue = { speaker: 'Mara', text: ENDING_LINE };
        return 'success';
      }
      if (state.selected !== null) {
        setDialogue(state, 'Mara', wrongUseLine(state, state.selected, 'garden-lantern'));
        return 'click';
      }
      setDialogue(state, 'Mara', lookLine(state, 'garden-lantern'));
      return 'click';
    }
    case 'bram': {
      setDialogue(state, 'Bram', bramLine(state));
      return 'click';
    }
    case 'oil-shelf': {
      if (!state.hasFlask) {
        state.hasFlask = true;
        giveItem(state, ITEM_FLASK);
        setDialogue(state, 'Mara', lookLine(state, 'oil-shelf'));
        toast(state, 'Picked up: Oil Flask');
        return 'pickup';
      }
      setDialogue(state, 'Mara', lookLine(state, 'oil-shelf'));
      return 'click';
    }
    case 'oil-barrel': {
      setDialogue(state, 'Mara', lookLine(state, 'oil-barrel'));
      return 'click';
    }
    case 'stairs-down': {
      state.scene = SCENE_CLIFF;
      setDialogue(state, 'Mara', 'Back outside, under the wide evening sky. The garden lantern waits by the path.');
      return 'scene';
    }
    case 'lamp-room-window': {
      setDialogue(state, 'Mara', windowLine(state));
      return 'click';
    }
    default:
      return 'click';
  }
}

/** The hint shown under a hovered hotspot, so the player always knows what will answer. */
export function hoverHint(state) {
  if (state.hover === null) return state.selected === null ? '' : 'Click a hotspot to use it, or click the item again to put it away.';
  const spot = HOTSPOTS[state.scene].find((entry) => entry.id === state.hover);
  if (!spot) return '';
  return `${spot.verb} — ${spot.label}`;
}
