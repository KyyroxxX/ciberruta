/* Sonidos de la app, generados en el navegador (sin archivos). Se silencian en Ajustes. */
import * as store from './store.js';

let ctx = null;
export const enabled = () => store.get().settings.sound !== false;
function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
/* Una nota: frecuencia, inicio y duración en segundos, forma de onda y volumen */
function tone(a, f, at, dur, type = 'sine', vol = .12, to = 0) {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .03);
}
const SOUNDS = {
  tick: a => tone(a, 620, 0, .05, 'triangle', .05),
  ok: a => { tone(a, 660, 0, .11, 'triangle'); tone(a, 990, .09, .18, 'triangle'); },
  fast: a => { tone(a, 660, 0, .08, 'triangle'); tone(a, 880, .07, .08, 'triangle'); tone(a, 1320, .14, .2, 'triangle'); },
  bad: a => tone(a, 220, 0, .26, 'sine', .13, 150),
  done: a => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, i * .09, .22, 'triangle', .11)),
  level: a => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, f, i * .08, .2, 'triangle', .11)); tone(a, 1568, .42, .5, 'sine', .09); },
  open: a => tone(a, 440, 0, .09, 'sine', .06, 660),
  nav: a => tone(a, 520, 0, .07, 'sine', .045, 700),
  tap: a => { tone(a, 740, 0, .05, 'triangle', .05); tone(a, 1110, .04, .07, 'sine', .035); },
  check: a => { tone(a, 880, 0, .06, 'triangle', .06); tone(a, 1320, .05, .1, 'triangle', .05); },
  pop: a => tone(a, 300, 0, .1, 'sine', .07, 620),
  solved: a => [659, 784, 988, 1319].forEach((f, i) => tone(a, f, i * .07, .2, 'triangle', .1))
};
export function play(name) {
  if (!enabled() || !SOUNDS[name]) return;
  try { const a = ac(); if (a) SOUNDS[name](a); } catch { /* sin audio: no pasa nada */ }
}
