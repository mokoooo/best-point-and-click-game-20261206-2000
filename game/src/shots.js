// The screenshot scenes behind ?shot=start|play|end. Each one stages a real state of the
// game's own rules — the same flags a player reaches by playing — so the frame is what the
// game really looks like, and the same seed always gives the same frame.
import { ITEM_FLASK, ITEM_KEY, ITEM_MATCHES } from './config.js';
import { bramLine } from './dialogue.js';
import { SCENE_CLIFF, SCENE_INSIDE, SCREEN_END, SCREEN_PLAY, giveItem } from './state.js';

/**
 * Set `state` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it.
 */
export function stageShot(name, state) {
  if (name === 'end') {
    state.scene = SCENE_CLIFF;
    state.screen = SCREEN_END;
    state.hasKey = true;
    state.doorOpen = true;
    state.hasFlask = true;
    state.lanternOiled = true;
    state.hasMatches = true;
    state.lanternLit = true;
    giveItem(state, ITEM_KEY);
    giveItem(state, ITEM_FLASK);
    giveItem(state, ITEM_MATCHES);
    state.dialogue = {
      speaker: 'Mara',
      text: 'The lamp catches, and the light sweeps out over the grey water. Somewhere out at sea, a ship turns toward home. The lantern keeper’s errand is done.',
    };
    state.beamAngle = 0.35;
    return SCREEN_END;
  }
  if (name === 'play') {
    state.scene = SCENE_INSIDE;
    state.screen = SCREEN_PLAY;
    state.hasKey = true;
    state.doorOpen = true;
    giveItem(state, ITEM_KEY);
    state.dialogue = {
      speaker: 'Mara',
      text: 'On the shelf: the oil flask, full to the brim, beside the spare wicks. Grandmother labelled it in her own hand: "FOR THE LIGHT".',
    };
    return SCREEN_PLAY;
  }
  // Start: the cliff at dusk, Mara and Old Bram in the scene, the key and the flask already
  // found, Bram's first line on screen — the cover shows everything the game is.
  state.scene = SCENE_CLIFF;
  state.screen = SCREEN_PLAY;
  state.hasKey = true;
  state.hasFlask = true;
  giveItem(state, ITEM_KEY);
  giveItem(state, ITEM_FLASK);
  state.selected = ITEM_FLASK;
  state.dialogue = { speaker: 'Bram', text: bramLine(state) };
  state.hover = 'garden-lantern';
  return SCREEN_PLAY;
}
