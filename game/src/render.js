// Everything the player sees, painted on one canvas: the dusk cliff with its lighthouse and
// cottage, the lamp room inside, the two people, the glowing hotspots, the dialogue bar, the
// inventory strip, the title and the ending. All art is drawn in code — no image files.
import { DIALOGUE, FONT, INVENTORY, ITEMS, PALETTE, UI_FONT } from './config.js';
import { HOTSPOTS } from './world.js';
import { createRandom } from './random.js';
import { SCENE_CLIFF, SCENE_INSIDE, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './state.js';

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_END };

const W = 1280;
const H = 720;
const GROUND = 520;

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const random = createRandom(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: random() * W, y: random() * 300, r: 0.6 + random() * 1.4, tw: random() * Math.PI * 2 });
  }
  const flowers = [];
  for (let i = 0; i < 26; i += 1) {
    flowers.push({ x: 40 + random() * 760, y: 470 + random() * 42, colour: random() < 0.5 ? PALETTE.flower : PALETTE.flower2 });
  }

  function fit() {
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.width = Math.round(W * scale * window.devicePixelRatio);
    canvas.height = Math.round(H * scale * window.devicePixelRatio);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function drawSky(state, horizonY) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY);
    for (const star of stars) {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.7 + star.tw));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The moon, low over the sea.
    const moonX = 1080;
    const moonY = 92;
    const glow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 90);
    glow.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
    glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(moonX - 90, moonY - 90, 180, 180);
    ctx.fillStyle = '#fdf3cf';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9a8';
    ctx.beginPath();
    ctx.arc(moonX - 10, moonY - 6, 7, 0, Math.PI * 2);
    ctx.arc(moonX + 12, moonY + 10, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSea(state, topY, bottomY) {
    const sea = ctx.createLinearGradient(0, topY, 0, bottomY);
    sea.addColorStop(0, PALETTE.sea);
    sea.addColorStop(1, PALETTE.seaDeep);
    ctx.fillStyle = sea;
    ctx.fillRect(0, topY, W, bottomY - topY);
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.28)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      const y = topY + 18 + row * 26;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 16) {
        const wave = Math.sin(x / 90 + state.time * 0.9 + row * 1.7) * 4;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    // A ship far out, waiting for the light.
    const shipX = 180 + Math.sin(state.time * 0.05) * 8;
    ctx.fillStyle = '#0e1a2c';
    ctx.beginPath();
    ctx.moveTo(shipX - 34, 408);
    ctx.lineTo(shipX + 34, 408);
    ctx.lineTo(shipX + 24, 424);
    ctx.lineTo(shipX - 24, 424);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(shipX - 3, 380, 5, 28);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(shipX - 3, 376, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGround() {
    ctx.fillStyle = PALETTE.grassDark;
    ctx.fillRect(0, 470, W, 66);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 470, W, 14);
    ctx.fillStyle = PALETTE.cliff;
    ctx.fillRect(0, 500, W, 36);
    for (const flower of flowers) {
      ctx.fillStyle = flower.colour;
      ctx.beginPath();
      ctx.arc(flower.x, flower.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // The garden path, pale stones from the cottage to the lighthouse.
    ctx.fillStyle = PALETTE.path;
    const stones = [[330, 500], [420, 508], [510, 500], [610, 508], [700, 500], [790, 508]];
    for (const [x, y] of stones) {
      ctx.beginPath();
      ctx.ellipse(x, y, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCottage(state) {
    // The cottage, left, with one warm window.
    ctx.fillStyle = PALETTE.cottageWall;
    ctx.fillRect(64, 380, 220, 140);
    ctx.fillStyle = PALETTE.cottageRoof;
    ctx.beginPath();
    ctx.moveTo(48, 384);
    ctx.lineTo(174, 316);
    ctx.lineTo(300, 384);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a2e22';
    ctx.fillRect(196, 440, 44, 80);
    ctx.fillStyle = PALETTE.windowGlow;
    roundRect(ctx, 108, 372, 116, 84, 6);
    ctx.fill();
    ctx.strokeStyle = '#5a2e22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(166, 372);
    ctx.lineTo(166, 456);
    ctx.moveTo(108, 414);
    ctx.lineTo(224, 414);
    ctx.stroke();
    const glow = ctx.createRadialGradient(166, 414, 10, 166, 414, 120);
    glow.addColorStop(0, 'rgba(255, 217, 138, 0.25)');
    glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(46, 294, 240, 240);
    // Chimney smoke, drifting.
    ctx.fillStyle = 'rgba(220, 210, 230, 0.35)';
    for (let i = 0; i < 3; i += 1) {
      const y = 300 - ((state.time * 12 + i * 22) % 66);
      ctx.beginPath();
      ctx.arc(252 + Math.sin(state.time + i) * 6, y, 7 + i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLighthouse(state) {
    const x = 852;
    const topY = 118;
    // The tower, white with red bands, the focal point of the scene.
    ctx.fillStyle = PALETTE.lighthouse;
    ctx.beginPath();
    ctx.moveTo(x + 14, GROUND);
    ctx.lineTo(x + 34, topY + 46);
    ctx.lineTo(x + 134, topY + 46);
    ctx.lineTo(x + 154, GROUND);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.lighthouseStripe;
    ctx.beginPath();
    ctx.moveTo(x + 22, 300);
    ctx.lineTo(x + 146, 300);
    ctx.lineTo(x + 150, 352);
    ctx.lineTo(x + 18, 352);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 28, 430);
    ctx.lineTo(x + 140, 430);
    ctx.lineTo(x + 144, 470);
    ctx.lineTo(x + 24, 470);
    ctx.closePath();
    ctx.fill();
    // The lamp room.
    ctx.fillStyle = '#2c2438';
    ctx.fillRect(x + 30, topY, 108, 48);
    ctx.fillStyle = state.lanternLit ? PALETTE.windowGlow : '#4a3f5e';
    ctx.fillRect(x + 40, topY + 8, 88, 32);
    ctx.fillStyle = '#2c2438';
    ctx.beginPath();
    ctx.moveTo(x + 24, topY);
    ctx.lineTo(x + 84, topY - 26);
    ctx.lineTo(x + 144, topY);
    ctx.closePath();
    ctx.fill();
    if (state.lanternLit) {
      const glow = ctx.createRadialGradient(x + 84, topY + 24, 6, x + 84, topY + 24, 150);
      glow.addColorStop(0, 'rgba(255, 217, 138, 0.7)');
      glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 66, topY - 126, 300, 300);
    }
    // The door, at the foot of the tower.
    ctx.fillStyle = state.doorOpen ? '#1c1426' : '#5a2e22';
    roundRect(ctx, 872, 330, 96, 190, 8);
    ctx.fill();
    if (state.doorOpen) {
      ctx.fillStyle = 'rgba(255, 217, 138, 0.35)';
      ctx.fillRect(880, 340, 80, 170);
    }
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(952, 428, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGardenLantern(state) {
    const x = 600;
    // A wrought-iron post with a glass lantern, the errand's second light.
    ctx.strokeStyle = '#1c1426';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, GROUND);
    ctx.lineTo(x, 400);
    ctx.stroke();
    ctx.fillStyle = '#1c1426';
    ctx.beginPath();
    ctx.moveTo(x - 26, 402);
    ctx.lineTo(x, 372);
    ctx.lineTo(x + 26, 402);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = state.lanternLit ? PALETTE.windowGlow : '#3a3348';
    roundRect(ctx, x - 20, 402, 40, 52, 5);
    ctx.fill();
    ctx.strokeStyle = '#1c1426';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 20, 402, 40, 52);
    if (state.lanternLit) {
      const glow = ctx.createRadialGradient(x, 428, 4, x, 428, 110);
      glow.addColorStop(0, 'rgba(255, 217, 138, 0.65)');
      glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 110, 318, 220, 220);
    }
    ctx.fillStyle = '#1c1426';
    ctx.fillRect(x - 30, 452, 60, 8);
  }

  function drawFlowerPot() {
    ctx.fillStyle = '#a8543a';
    ctx.beginPath();
    ctx.moveTo(300, 470);
    ctx.lineTo(388, 470);
    ctx.lineTo(378, 520);
    ctx.lineTo(310, 520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c4f2a';
    ctx.beginPath();
    ctx.arc(322, 462, 16, 0, Math.PI * 2);
    ctx.arc(344, 452, 18, 0, Math.PI * 2);
    ctx.arc(366, 462, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.flower;
    for (const [x, y] of [[322, 450], [344, 440], [366, 450], [334, 458]]) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMara(state) {
    const x = 452;
    const feet = GROUND;
    // Mara, the lantern keeper: blue cloak, red scarf, dark hair — readable by silhouette.
    ctx.fillStyle = PALETTE.maraCloak;
    ctx.beginPath();
    ctx.moveTo(x - 26, feet);
    ctx.lineTo(x - 16, feet - 78);
    ctx.lineTo(x + 16, feet - 78);
    ctx.lineTo(x + 26, feet);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c39a';
    ctx.beginPath();
    ctx.arc(x, feet - 92, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraHair;
    ctx.beginPath();
    ctx.arc(x, feet - 96, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 14, feet - 96, 5, 26);
    ctx.fillRect(x + 9, feet - 96, 5, 26);
    ctx.fillStyle = PALETTE.maraScarf;
    ctx.fillRect(x - 14, feet - 80, 28, 8);
    ctx.fillRect(x + 8, feet - 74, 8, 18);
    // Her hand lantern, unlit until the end.
    ctx.strokeStyle = '#e8c39a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 16, feet - 62);
    ctx.lineTo(x + 34, feet - 52);
    ctx.stroke();
    ctx.fillStyle = state.lanternLit ? PALETTE.windowGlow : '#3a3348';
    roundRect(ctx, x + 30, feet - 52, 14, 18, 3);
    ctx.fill();
  }

  function drawBram(state) {
    const x = 1052;
    const feet = GROUND;
    // Old Bram: wide hat, white beard, brown coat, leaning on his stick.
    ctx.fillStyle = PALETTE.bramCoat;
    ctx.beginPath();
    ctx.moveTo(x - 24, feet);
    ctx.lineTo(x - 14, feet - 72);
    ctx.lineTo(x + 14, feet - 72);
    ctx.lineTo(x + 24, feet);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.bramBeard;
    ctx.beginPath();
    ctx.moveTo(x - 10, feet - 88);
    ctx.lineTo(x + 10, feet - 88);
    ctx.lineTo(x, feet - 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c39a';
    ctx.beginPath();
    ctx.arc(x, feet - 92, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3a22';
    ctx.beginPath();
    ctx.ellipse(x, feet - 100, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 12, feet - 116, 24, 16);
    ctx.strokeStyle = '#6b4a22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 26, feet - 70);
    ctx.lineTo(x + 30, feet);
    ctx.stroke();
  }

  function drawInside(state) {
    const wall = ctx.createLinearGradient(0, 0, 0, 536);
    wall.addColorStop(0, '#3a2a20');
    wall.addColorStop(1, '#241a12');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, 536);
    ctx.fillStyle = '#4a3524';
    ctx.fillRect(0, 470, W, 66);
    // The lamp room window: the sea and the waiting ships.
    ctx.fillStyle = '#0e1a2c';
    roundRect(ctx, 540, 140, 200, 120, 8);
    ctx.fill();
    const seaGlow = ctx.createLinearGradient(0, 140, 0, 260);
    seaGlow.addColorStop(0, '#e0784a');
    seaGlow.addColorStop(0.6, '#5b2a63');
    seaGlow.addColorStop(1, '#1d3a5f');
    ctx.fillStyle = seaGlow;
    ctx.fillRect(548, 148, 184, 104);
    ctx.strokeStyle = '#4a3524';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(640, 140);
    ctx.lineTo(640, 260);
    ctx.moveTo(540, 200);
    ctx.lineTo(740, 200);
    ctx.stroke();
    // The oil shelf, with the flask until Mara takes it.
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(180, 360, 220, 14);
    ctx.fillRect(180, 260, 220, 14);
    ctx.fillRect(186, 274, 10, 86);
    ctx.fillRect(384, 274, 10, 86);
    // The flask rests on the lower plank until Mara takes it, beside a coil of spare wick.
    if (!state.hasFlask) drawItemIcon('oil-flask', 250, 320, 44);
    drawWickCoil(330, 349);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('spare wicks', 300, 392);
    // The oil barrel.
    ctx.fillStyle = '#6b4a22';
    ctx.beginPath();
    ctx.ellipse(950, 360, 70, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(880, 360, 140, 150);
    ctx.beginPath();
    ctx.ellipse(950, 510, 70, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2a12';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(880, 400);
    ctx.lineTo(1020, 400);
    ctx.moveTo(880, 470);
    ctx.lineTo(1020, 470);
    ctx.stroke();
    // The stairs winding down to the door.
    ctx.fillStyle = '#5a3a22';
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(520 + i * 8, 500 - i * 24, 240 - i * 16, 22);
    }
    // A hanging lamp, warm in the dark room.
    ctx.strokeStyle = '#1c1426';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(640, 0);
    ctx.lineTo(640, 80);
    ctx.stroke();
    ctx.fillStyle = PALETTE.windowGlow;
    roundRect(ctx, 622, 80, 36, 44, 6);
    ctx.fill();
    const glow = ctx.createRadialGradient(640, 102, 4, 640, 102, 180);
    glow.addColorStop(0, 'rgba(255, 217, 138, 0.35)');
    glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(460, -78, 360, 360);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 20px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Inside the lighthouse — the lamp room stairs climb above', W / 2, 36);
  }

  // A coil of spare wick cord lying on the shelf: concentric rings seen from the side,
  // resting on the plank, with a loose end trailing along it.
  function drawWickCoil(x, y) {
    ctx.strokeStyle = '#d8d2c4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 2);
    ctx.quadraticCurveTo(x + 20, y + 6, x + 30, y + 2);
    ctx.stroke();
  }

  /** One inventory item's icon, drawn in code at (x, y) inside a box of `size`. */
  function drawItemIcon(id, x, y, size) {
    const s = size / 44;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (id === 'brass-key') {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(14, 14, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(22, 20);
      ctx.lineTo(38, 36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(32, 30);
      ctx.lineTo(38, 28);
      ctx.lineTo(36, 34);
      ctx.closePath();
      ctx.fillStyle = PALETTE.gold;
      ctx.fill();
    } else if (id === 'oil-flask') {
      ctx.fillStyle = '#3f7a4a';
      roundRect(ctx, 10, 14, 24, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#2c5a34';
      ctx.fillRect(17, 6, 10, 10);
      ctx.fillStyle = 'rgba(255, 217, 138, 0.5)';
      ctx.fillRect(14, 18, 5, 18);
    } else if (id === 'matches') {
      ctx.fillStyle = '#b8452f';
      roundRect(ctx, 6, 12, 32, 22, 3);
      ctx.fill();
      ctx.fillStyle = '#f4ead8';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MATCH', 22, 26);
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 16);
      ctx.lineTo(14, 20);
      ctx.moveTo(16, 14);
      ctx.lineTo(20, 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHotspots(state) {
    const pulse = 0.55 + 0.45 * Math.sin(state.time * 2.4);
    for (const spot of HOTSPOTS[state.scene]) {
      const hovered = state.hover === spot.id;
      ctx.save();
      ctx.globalAlpha = hovered ? 0.95 : 0.45 + pulse * 0.3;
      ctx.strokeStyle = PALETTE.hotspot;
      ctx.lineWidth = hovered ? 4 : 2.5;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -state.time * 18;
      roundRect(ctx, spot.x, spot.y, spot.width, spot.height, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = hovered ? 0.35 : 0.12 + pulse * 0.08;
      ctx.fillStyle = PALETTE.hotspot;
      roundRect(ctx, spot.x, spot.y, spot.width, spot.height, 12);
      ctx.fill();
      ctx.restore();
      if (hovered) {
        const label = `${spot.verb} — ${spot.label}`;
        ctx.font = `bold 17px ${UI_FONT}`;
        const width = ctx.measureText(label).width + 24;
        const lx = Math.max(8, Math.min(W - width - 8, spot.x + spot.width / 2 - width / 2));
        const ly = Math.max(8, spot.y - 38);
        ctx.fillStyle = 'rgba(24, 18, 40, 0.92)';
        roundRect(ctx, lx, ly, width, 30, 15);
        ctx.fill();
        ctx.fillStyle = PALETTE.hotspot;
        ctx.textAlign = 'center';
        ctx.fillText(label, lx + width / 2, ly + 21);
      }
    }
  }

  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 10);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 16px ${UI_FONT}`;
    ctx.fillText(state.dialogue.speaker, DIALOGUE.x + 18, DIALOGUE.y + 24);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT}`;
    const lines = wrapText(ctx, state.dialogue.text, DIALOGUE.width - 36);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, DIALOGUE.x + 18, DIALOGUE.y + 50 + i * 24);
    });
    if (state.toast !== '' && state.time < state.toastUntil) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `bold 15px ${UI_FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText(state.toast, DIALOGUE.x + DIALOGUE.width - 18, DIALOGUE.y + 24);
      ctx.textAlign = 'left';
    }
  }

  function drawInventory(state) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 13px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', INVENTORY.x + 14, INVENTORY.y + 22);
    const startX = INVENTORY.x + 120;
    for (let i = 0; i < 3; i += 1) {
      const x = startX + i * (INVENTORY.slot + INVENTORY.gap);
      const y = INVENTORY.y + 8;
      const id = state.inventory[i];
      const selected = id !== undefined && state.selected === id;
      ctx.fillStyle = selected ? '#3a2a55' : '#171222';
      roundRect(ctx, x, y, INVENTORY.slot, 64, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
      ctx.lineWidth = selected ? 3 : 1.5;
      roundRect(ctx, x, y, INVENTORY.slot, 64, 8);
      ctx.stroke();
      if (id !== undefined) {
        drawItemIcon(id, x + 14, y + 8, 44);
        ctx.fillStyle = PALETTE.text;
        ctx.font = `11px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[id].name, x + INVENTORY.slot / 2, y + 60);
        ctx.textAlign = 'left';
      }
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${UI_FONT}`;
    ctx.textAlign = 'right';
    const hint = state.selected !== null
      ? 'Click a hotspot to use it — or click the item again to put it away.'
      : 'Click an item to hold it, then click where it belongs.';
    ctx.fillText(hint, INVENTORY.x + INVENTORY.width - 14, INVENTORY.y + 22);
    ctx.textAlign = 'left';
  }

  function drawMute(state) {
    ctx.fillStyle = 'rgba(24, 18, 40, 0.85)';
    roundRect(ctx, 1208, 12, 48, 48, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, 1208, 12, 48, 48, 10);
    ctx.stroke();
    ctx.fillStyle = state.muted ? PALETTE.muted : PALETTE.gold;
    ctx.font = '24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.muted ? '✕' : '♪', 1232, 44);
    ctx.textAlign = 'left';
  }

  function drawTitle(state) {
    drawCliffScene(state);
    ctx.fillStyle = 'rgba(16, 10, 32, 0.55)';
    ctx.fillRect(0, 0, W, 536);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The Lantern Keeper’s Errand', W / 2, 240);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `italic 26px ${FONT}`;
    ctx.fillText('A quiet evening, a dark lighthouse, and one small errand before nightfall.', W / 2, 290);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `20px ${UI_FONT}`;
    ctx.fillText('Click anywhere to begin — click what glows, talk to Old Bram, and light the lamp.', W / 2, 350);
    ctx.textAlign = 'left';
    drawDialogue(state);
    drawInventory(state);
    drawMute(state);
  }

  function drawCliffScene(state) {
    drawSky(state, 400);
    drawSea(state, 380, 520);
    drawGround();
    drawCottage(state);
    drawLighthouse(state);
    drawGardenLantern(state);
    drawFlowerPot();
    drawMara(state);
    drawBram(state);
  }

  function drawEnding(state) {
    drawSky(state, 400);
    drawSea(state, 380, 520);
    drawGround();
    drawCottage(state);
    drawLighthouse(state);
    drawGardenLantern(state);
    drawFlowerPot();
    drawMara(state);
    drawBram(state);
    // The ground continues under the ending panel, so the frame has no empty band.
    ctx.fillStyle = '#241d33';
    ctx.fillRect(0, 536, W, H - 536);
    // The beam sweeps out over the sea.
    const lampX = 936;
    const lampY = 142;
    const angle = state.beamAngle;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(lampX, lampY);
    ctx.lineTo(lampX + Math.cos(angle - 0.12) * 900, lampY + Math.sin(angle - 0.12) * 900);
    ctx.lineTo(lampX + Math.cos(angle + 0.12) * 900, lampY + Math.sin(angle + 0.12) * 900);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(16, 10, 32, 0.72)';
    roundRect(ctx, 190, 120, 900, 240, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    roundRect(ctx, 190, 120, 900, 240, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 40px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The Light Is Lit', W / 2, 180);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `21px ${FONT}`;
    const lines = wrapText(ctx, state.dialogue.text, 840);
    lines.forEach((line, i) => ctx.fillText(line, W / 2, 226 + i * 30));
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `18px ${UI_FONT}`;
    ctx.fillText('Click anywhere to play again.', W / 2, 330);
    ctx.textAlign = 'left';
  }

  /** Paint the whole game for the current state. */
  function draw(state) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#11141b';
    ctx.fillRect(0, 0, W, H);
    if (state.screen === SCREEN_TITLE) {
      drawTitle(state);
      return;
    }
    if (state.screen === SCREEN_END) {
      drawEnding(state);
      return;
    }
    if (state.scene === SCENE_CLIFF) drawCliffScene(state);
    else drawInside(state);
    drawHotspots(state);
    drawDialogue(state);
    drawInventory(state);
    drawMute(state);
  }

  return { draw, fit };
}
