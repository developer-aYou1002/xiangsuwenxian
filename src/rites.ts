import type { State } from "./world.ts";
import { rank } from "./realms.ts";
import { formed } from "./arrays.ts";
export const rites = () => ({ jade: 0, pill: false, sigil: 0, protector: 0 });
export const validRites = (s: State) =>
  s.sigil <= 2 && (!s.protector || !!s.bond[s.protector - 1]);
export const crystals = (s: State) =>
  s.level >= 5 && s.level < 8 ? rank(s) - 4 : 0;
export function support(s: State) {
  const i = s.protector - 1;
  const aid = s.bond[i] && !s.jobs[i] ? 5 + s.bond[i] + s.allyRealm[i] : 0;
  const artifact = s.refined[s.destiny[0] - 1] || 0;
  const mastery = Math.min(25, s.clears * 2);
  return {
    attack: mastery + (s.sigil === 1 ? 18 : 0) + artifact * 4 + aid,
    life:
      mastery +
      (s.pill ? 25 : 0) +
      (s.sigil === 2 ? 20 : 0) +
      (formed(s) ? 10 : 0) +
      aid,
    aid,
  };
}
export function prepareRite(s: State, i: number) {
  if (s.trial || s.level < 5 || !Number.isInteger(i)) return false;
  if (i === 0 && !s.pill && s.herbs >= 3) {
    s.herbs -= 3;
    s.pill = true;
    return true;
  }
  if ((i === 1 || i === 2) && s.sigil !== i && (s.sigil || s.ore >= 2)) {
    if (!s.sigil) s.ore -= 2;
    s.sigil = i;
    return true;
  }
  if (i === 3 || (s.bond[i - 4] && !s.jobs[i - 4])) {
    s.protector = i - 3;
    return true;
  }
  return false;
}
