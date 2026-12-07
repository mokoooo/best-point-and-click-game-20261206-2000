// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 520 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Layout of the dialogue bar and the inventory strip at the bottom of the screen. */
export const DIALOGUE = { x: 24, y: 536, width: 1232, height: 76 };
export const INVENTORY = { x: 24, y: 624, width: 1232, height: 80, slot: 72, gap: 12 };

export const PALETTE = {
  skyTop: '#1c1440',
  skyMid: '#5b2a63',
  skyHorizon: '#e0784a',
  sea: '#1d3a5f',
  seaDeep: '#12263f',
  cliff: '#3a2f45',
  cliffTop: '#4d4258',
  lighthouse: '#f4ead8',
  lighthouseStripe: '#b8452f',
  cottageWall: '#e8d5a8',
  cottageRoof: '#8a3b2e',
  windowGlow: '#ffd98a',
  path: '#8a7a63',
  grass: '#3f6b3a',
  grassDark: '#2c4f2a',
  flower: '#e86a8a',
  flower2: '#f2c94c',
  maraCloak: '#2f6db3',
  maraScarf: '#d94f3d',
  maraHair: '#5a3a22',
  bramCoat: '#6b5a3e',
  bramBeard: '#d8d2c4',
  panel: '#241d33',
  panelEdge: '#6b5a8a',
  text: '#f5efe0',
  muted: '#b8a8cc',
  gold: '#f2c94c',
  hotspot: '#ffd98a',
};

/** Item ids, in the order they appear in the inventory strip. */
export const ITEM_KEY = 'brass-key';
export const ITEM_FLASK = 'oil-flask';
export const ITEM_MATCHES = 'matches';

export const ITEMS = {
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', hint: 'The key to the lighthouse door.' },
  [ITEM_FLASK]: { id: ITEM_FLASK, name: 'Oil Flask', hint: 'Full of lamp oil. Smells of the sea.' },
  [ITEM_MATCHES]: { id: ITEM_MATCHES, name: 'Matches', hint: 'Dry matches, struck on the cottage sill.' },
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
