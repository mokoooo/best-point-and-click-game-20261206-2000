// Every spoken line in the game. Bram, the old keeper, remembers what Mara has done: each
// of his lines is picked from the progress flags, so he never repeats a line that no longer
// fits. Mara's lines are her own thoughts and hints, one per hotspot per progress step.
import { errandStep } from './state.js';

/** What Bram says when Mara talks to him, by how far along the errand she is. */
export function bramLine(state) {
  if (state.lanternLit) {
    return 'There she burns! Look at her, Mara — the ships will see us all the way from the grey water. Your grandmother would be proud.';
  }
  if (state.lanternOiled) {
    return 'The wick is wet with oil, good. Now a spark, girl. Strike a match and give her light — mind your fingers, the glass bites when it is cold.';
  }
  if (state.doorOpen) {
    return 'The door is open, then. The oil flask is on the shelf inside, beside the spare wicks. Take it — and mind the third step, it creaks like a gull.';
  }
  if (state.hasKey) {
    return 'You found the key! It was under the flower pot all along — your grandmother hid it there when she was a girl, and I never told a soul. The lighthouse door will open for it now.';
  }
  return 'Evening, Mara. The lamp is dark and the tide is turning — the ships will need our light tonight. The lighthouse key is hidden somewhere in the garden, as always. Your grandmother never could abide a key on a hook.';
}

/** What Mara says to herself when she looks at something, by progress step. */
export function lookLine(state, hotspot) {
  const step = errandStep(state);
  switch (hotspot) {
    case 'lighthouse-door':
      if (state.lanternLit) return 'The lighthouse door stands open, and the light turns above us. The night is ours again.';
      if (state.doorOpen) return 'The door is open. Inside, the stairs climb up to the lamp room — and the oil flask waits on the shelf.';
      if (state.hasKey) return 'The brass key turns with a click that sounds like coming home. The lighthouse door is open.';
      return 'The lighthouse door is locked tight. The brass key is hidden somewhere in the garden — Grandmother always hid it in the flowers.';
    case 'garden-lantern':
      if (state.lanternLit) return 'The garden lantern burns warm and steady beside the path. Two lights tonight — one for the ships, one for home.';
      if (state.lanternOiled) return 'The lantern is oiled and ready. One struck match and it will burn.';
      return 'The garden lantern is dark and dry. It needs oil before it will burn — the flask is inside the lighthouse, on the shelf.';
    case 'flower-pot':
      if (state.hasKey) return 'The flower pot, where Grandmother hid the key. The geraniums are still blooming, bless them.';
      return 'Under the geraniums — the brass key, just where Grandmother always hid it! Cold and heavy in my hand.';
    case 'cottage-window':
      if (state.hasMatches) return 'The cottage window glows warm. The matchbox is in my pocket now — the sill is bare.';
      return 'On the cottage sill, beside the geraniums — a box of matches, dry as bone. I will take them; the lamp will need a spark.';
    case 'oil-shelf':
      if (state.hasFlask) return 'The shelf is bare now, except for the spare wicks. The flask is in my bag.';
      return 'On the shelf: the oil flask, full to the brim, beside the spare wicks. Grandmother labelled it in her own hand: "FOR THE LIGHT".';
    case 'oil-barrel':
      return 'The oil barrel, half full and smelling of the sea. Enough oil here to keep the lamp burning all winter.';
    case 'stairs-down':
      return 'The stairs wind down to the lighthouse door. The garden is waiting outside.';
    case 'bram':
      return bramLine(state);
    default:
      return 'The evening is quiet, and the sea is waiting.';
  }
}

/** A hint when the player uses the wrong item on a hotspot. */
export function wrongUseLine(state, itemId, hotspot) {
  if (hotspot === 'lighthouse-door' && itemId !== 'brass-key') {
    return 'That will not open the lighthouse door. The door wants its brass key — hidden somewhere in the garden.';
  }
  if (hotspot === 'garden-lantern' && itemId === 'brass-key') {
    return 'The key does not fit the lantern. The lantern wants oil — the flask is inside the lighthouse.';
  }
  if (hotspot === 'garden-lantern' && itemId === 'matches' && !state.lanternOiled) {
    return 'A match would only sputter out — the lantern is dry. Oil it first, then strike the match.';
  }
  return 'That does not work here. Perhaps something else is needed.';
}

/** The ending line, spoken when the lamp is lit. */
export const ENDING_LINE =
  'The lamp catches, and the light sweeps out over the grey water. Somewhere out at sea, a ship turns toward home. The lantern keeper’s errand is done.';
