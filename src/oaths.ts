import type { State } from "./world.ts";
import { choice, ledger } from "./affection.ts";
export const oaths = () => ({ vows: ledger() });
const ready = (s: State, i: number) =>
  s.bond[i] === 5 && s.warmth[i] === 12 && s.questStep[i] >= 2;
export const validOaths = (s: State) =>
  s.vows.filter((v) => v === 1).length <= 1 &&
  s.vows.every((v, i) => !v || (v <= 2 && ready(s, i)));
export const relation = (s: State, i: number) =>
  s.vows[i] === 1
    ? "道侣"
    : s.vows[i] === 2
      ? "金兰"
      : s.bond[i] === 5
        ? "知己"
        : "同行";
export function vow(s: State, i: number, n: number) {
  if (!Number.isInteger(i) || !ready(s, i) || ![0, 1, 2].includes(n))
    return false;
  if (Boolean(n) === Boolean(s.vows[i]) || (n === 1 && s.vows.includes(1)))
    return false;
  s.vows[i] = n;
  return true;
}
export function oathPage(s: State, i: number, cmd: string) {
  const v = s.vows[i],
    titles = ["解除誓约，回到知己", "结为道侣", "义结金兰"];
  const offer = v
    ? choice(i, "ask0", "解除誓约")
    : choice(
        i,
        "ask1",
        s.vows.includes(1) ? "已有道侣" : titles[1],
        !s.vows.includes(1),
      ) + choice(i, "ask2", titles[2]);
  const n = Number(cmd.slice(3));
  const confirm = /^ask[012]$/.test(cmd)
    ? choice(i, "seal" + n, "确认" + titles[n]) + choice(i, "cancel", "取消")
    : offer;
  return `<article><b>关系 · ${relation(s, i)}</b>
<p>${v === 1 ? "「愿与你共看人间四季，直到青山白头。」" : v === 2 ? "「一诺重千金。危难时，你我互为后盾。」" : "好感五级成为知己。亲密满且完成委托后可立誓。"}</p>
<p>知己起本人攻击 +2。道侣另加 6% 暴击，全队仅一位。金兰另加 4 防御，可结交多人。解除保留好感和专武。</p>
${ready(s, i) ? '<div class="actions">' + confirm + "</div>" : ""}</article>`;
}
