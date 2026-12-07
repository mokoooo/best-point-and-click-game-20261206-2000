// Pointer input: the mouse position in logical pixels, which hotspot it hovers, and the clicks
// queued since the last frame. Hovering a hotspot or an inventory item turns the cursor into a
// pointer and shows what will answer, so the player always knows what a click will do.
import { FIELD } from './config.js';
import { hotspotAt, inventorySlotAt } from './world.js';

export function createInput(canvas, state) {
  let mouseX = FIELD.width / 2;
  let mouseY = FIELD.height / 2;
  let clicks = [];

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  function refreshHover() {
    const spot = hotspotAt(state, mouseX, mouseY);
    state.hover = spot === null ? null : spot.id;
    const overItem = spot === null && inventorySlotAt(state, mouseX, mouseY) !== null;
    const overMute = mouseX >= 1208 && mouseX < 1256 && mouseY >= 12 && mouseY < 60;
    canvas.style.cursor = spot !== null || overItem || overMute ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event);
    mouseX = point.x;
    mouseY = point.y;
    refreshHover();
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event);
    mouseX = point.x;
    mouseY = point.y;
    refreshHover();
    clicks.push(point);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM') {
      state.muted = !state.muted;
    }
  });

  return {
    /** The clicks since the last call, each { x, y } in logical pixels. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
  };
}
