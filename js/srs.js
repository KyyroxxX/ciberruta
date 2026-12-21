import { today, addDays } from './util.js';

/* Repaso espaciado sencillo (variante de SM-2). q: 0 otra vez, 1 difícil, 2 bien, 3 fácil */
export function schedule(card, q) {
  let { ef = 2.5, int = 0, reps = 0, lapses = 0 } = card || {};
  if (q === 0) { reps = 0; int = 0; lapses++; ef = Math.max(1.3, ef - 0.2); }
  else {
    if (q === 1) { int = Math.max(1, Math.round((int || 1) * 1.2)); ef = Math.max(1.3, ef - 0.15); }
    else if (q === 2) { int = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(int * ef); }
    else { int = reps === 0 ? 3 : Math.round((int || 3) * ef * 1.3); ef += 0.15; }
    reps++;
  }
  return { ef, int, reps, lapses, due: q === 0 ? today() : addDays(today(), Math.max(1, int)), last: today() };
}
export const isDue = c => !c || !c.due || c.due <= today();
