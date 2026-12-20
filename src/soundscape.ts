import type { State } from "./world.ts";
export const mixer = () => ({ fxVolume: 3, bgmVolume: 2 });
export const validMix = (s: State) => s.fxVolume <= 4 && s.bgmVolume <= 4;
export const scenes = ["竹影", "山雨", "夜渡", "洛水", "破阵", "云外"];
const scores = [
  [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2],
  [2, 4, 7, 9, 14, 12, 9, 7, 4, 2, 0, -3, 2, 4, 7, 4],
  [-3, 0, 4, 7, 0, 2, 7, 9, 4, 0, -3, 0, 2, 4, 2, 0],
  [7, 9, 12, 16, 14, 12, 9, 7, 4, 7, 9, 7, 4, 2, 4, 0],
  [-12, -5, 0, -5, -12, -3, 2, 4, -8, -3, 4, 7, 9, 7, 2, 0],
  [12, 9, 7, 4, 7, 12, 16, 14, 12, 7, 9, 12, 7, 4, 2, 7],
];
export function theme(s: State, town: boolean) {
  if (town) return 3;
  if (s.wave === 3 || s.trial || s.venture) return 4;
  if (s.portal) return 5;
  return s.region ? (s.region - 1) % 3 : Math.floor(s.stage / 4);
}
const effects = {
  strike: [392, 196],
  critical: [660, 988, 330],
  hurt: [174, 110],
  drop: [523, 659, 784],
  victory: [392, 523],
  rise: [330, 392, 523, 659, 784],
  press: [880],
};
export function play(
  ctx: AudioContext | undefined,
  s: State,
  cue: keyof typeof effects | number[],
  music = false,
) {
  const volume = music ? s.bgmVolume : s.fxVolume;
  if (!ctx || !s.sound || !volume || document.hidden || ctx.state === "closed")
    return;
  const chord = typeof cue === "string" ? effects[cue] : cue;
  chord.forEach((freq, i) => {
    const t =
      ctx.currentTime + i * (music ? 0.015 : cue === "rise" ? 0.1 : 0.044);
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = music || cue === "critical" ? "triangle" : "sine";
    osc.frequency.value = freq;
    if (cue === "strike" || cue === "hurt")
      osc.frequency.exponentialRampToValueAtTime(freq * 0.38, t + 0.1);
    const duration = music ? 0.55 : cue === "press" ? 0.065 : 0.19;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(
      volume * (music ? 0.006 : 0.012),
      t + 0.007,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  });
}
export function phrase(index: number, beat: number) {
  const lead = 262 * 2 ** (scores[index][beat % 16] / 12);
  return beat % 4 ? [lead] : [lead, beat % 8 ? 196 : 131];
}
export const soundSettings = (s: State) =>
  ["音效", "音乐"]
    .map(
      (label, i) =>
        `<p>${label}音量</p><div class="actions research">${[0, 1, 2, 3, 4].map((n) => `<button data-do="${i ? "bgmVolume" : "fxVolume"}" data-i="${n}" aria-pressed="${n === (i ? s.bgmVolume : s.fxVolume)}">${25 * n}%</button>`).join("")}</div>`,
    )
    .join("");
