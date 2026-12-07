// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between three screens: title, play and the ending.
//
// ?seed=N fixes the scenery. ?shot=start|play|end (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { playSound } from './audio.js';
import { applyClick } from './world.js';
import { stageShot } from './shots.js';
import { createGameState, resetGame, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './state.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGameState();
const renderer = createRenderer(canvas, seed);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, state);
  let accumulator = 0;
  let last = performance.now();

  function step() {
    state.time += STEP;
    if (state.screen === SCREEN_END) {
      state.beamAngle += STEP * 0.5;
    }
    if (state.toast !== '' && state.time >= state.toastUntil) state.toast = '';
  }

  function handleClick(point) {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      playSound(state, 'click');
      announce('Playing. Click what glows; talk to Old Bram; light the lamp.');
      return;
    }
    if (state.screen === SCREEN_END) {
      resetGame(state);
      playSound(state, 'click');
      announce('A new evening. The lighthouse lamp is dark again.');
      return;
    }
    const result = applyClick(state, point.x, point.y);
    if (result === 'restart') return;
    if (result === 'success') {
      playSound(state, 'success');
      announce('The light is lit. The lantern keeper’s errand is done.');
      return;
    }
    playSound(state, result);
    announce(`${state.dialogue.speaker}: ${state.dialogue.text}`);
  }

  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    for (const click of input.takeClicks()) handleClick(click);
    renderer.draw(state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
