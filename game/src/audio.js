// Procedural sound: every effect is a few oscillators through WebAudio, so the game needs no
// audio files at all. The context is created on the first user gesture (browsers forbid sound
// before one); a muted game never creates it.
let context = null;

function audioContext() {
  if (context !== null) return context;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

/** One short tone: frequency, seconds, kind of wave, and how loud. */
function tone(ctx, frequency, seconds, kind, gainValue, when = 0) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = kind;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, ctx.currentTime + when);
  gain.gain.linearRampToValueAtTime(gainValue, ctx.currentTime + when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(ctx.currentTime + when);
  oscillator.stop(ctx.currentTime + when + seconds + 0.05);
}

/** Play the named effect, unless the game is muted. The first call also wakes the context. */
export function playSound(state, name) {
  if (state.muted) return;
  const ctx = audioContext();
  if (ctx === null) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  switch (name) {
    case 'click':
      tone(ctx, 660, 0.07, 'triangle', 0.12);
      break;
    case 'pickup':
      tone(ctx, 523, 0.1, 'triangle', 0.14);
      tone(ctx, 784, 0.14, 'triangle', 0.14, 0.08);
      break;
    case 'door':
      tone(ctx, 180, 0.25, 'sine', 0.16);
      tone(ctx, 120, 0.3, 'sine', 0.12, 0.1);
      break;
    case 'scene':
      tone(ctx, 392, 0.12, 'sine', 0.1);
      tone(ctx, 523, 0.16, 'sine', 0.1, 0.1);
      break;
    case 'success':
      tone(ctx, 523, 0.16, 'triangle', 0.15);
      tone(ctx, 659, 0.16, 'triangle', 0.15, 0.12);
      tone(ctx, 784, 0.3, 'triangle', 0.18, 0.24);
      tone(ctx, 1047, 0.4, 'triangle', 0.12, 0.36);
      break;
    default:
      break;
  }
}
