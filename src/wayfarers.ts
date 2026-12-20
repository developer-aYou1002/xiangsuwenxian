import type { State } from "./world.ts";
import { lands } from "./atlas.ts";
import { action, season, sign, here } from "./roam.ts";
export const wayfarers = () => ({
  standing: [3, 3, 3, 3],
  metAt: [0, 0, 0, 0],
  marketStamp: 0,
});
const people = [
  [
    "镖师顾行舟",
    "镖车断了轴，借我几块铁补上吧。",
    "ore",
    "玄铁",
    4,
    "timber",
    "灵木",
    16,
  ],
  [
    "药农叶蓁",
    "药圃昨夜遭了霜，能匀我几株药苗吗？",
    "herbs",
    "药草",
    8,
    "jade",
    "灵玉",
    2,
  ],
  [
    "木匠闻松",
    "山桥年久失修，还差几根梁。",
    "timber",
    "灵木",
    3,
    "dust",
    "灵砂",
    16,
  ],
  [
    "鉴宝师秦砚",
    "我想修一面古镜，缺些抛光的砂。",
    "dust",
    "灵砂",
    5,
    "blackOre",
    "玄晶",
    2,
  ],
] as const;
const titles = ["死敌", "仇家", "不睦", "萍水相逢", "相识", "好友", "莫逆"];
export const validWayfarers = (s: State) =>
  s.standing.every(
    (v, i) =>
      v <= 6 && Math.abs(v - 3) <= s.metAt[i] && s.metAt[i] <= season(s),
  ) && s.marketStamp <= season(s);
export const whereabouts = (s: State, i: number) =>
  (season(s) + i * 3) % Math.min(10, 1 + s.conquests.filter(Boolean).length);
export const visitors = (s: State, j: number) =>
  people.filter((_, i) => whereabouts(s, i) === j).length;
export const asking = (s: State, i: number) => 600 + (3 - s.standing[i]) * 100;
export function encounterNpc(s: State, j: number, cmd: string) {
  if (!here(s, j) || !/^(help|cross|peace|trade)[0-3]$/.test(cmd)) return false;
  const i = Number(cmd.slice(-1)),
    v = s.standing[i],
    turn = season(s);
  const [, , item, , cost, goods, , n] = people[i];
  if (cmd.startsWith("trade")) {
    const price = asking(s, i);
    if (sign(s, j) !== 9 || s.marketStamp === turn || v <= 1 || s.gold < price)
      return false;
    s.gold -= price;
    s[goods] += n;
    s.marketStamp = turn;
    return true;
  }
  if (whereabouts(s, i) !== j || s.metAt[i] === turn) return false;
  if (cmd.startsWith("help")) {
    if (v >= 6 || v <= 1 || s[item] < cost) return false;
    s[item] -= cost;
    s.standing[i]++;
  } else if (cmd.startsWith("peace")) {
    if (v >= 3 || s.gold < 450) return false;
    s.gold -= 450;
    s.standing[i] = 3;
  } else {
    if (v === 0) return false;
    s.gold += 180;
    s.standing[i]--;
  }
  s.metAt[i] = turn;
  return true;
}
export function peoplePage(s: State, j: number, cmd: string) {
  encounterNpc(s, j, cmd);
  const fair = sign(s, j) === 9;
  const market = fair
    ? "<article><b>四家联号 · 铜钱 " +
      s.gold +
      "</b><p>各家寄售，本轮限购一份。交情影响报价，仇家拒售。</p>" +
      (s.marketStamp === season(s)
        ? "已成交"
        : people
            .map(([name, , , , , , label, n], i) =>
              action(
                s,
                j,
                "trade" + i,
                name.slice(0, 2) +
                  " · " +
                  label +
                  " ×" +
                  n +
                  (s.standing[i] <= 1 ? " 拒售" : " · " + asking(s, i) + " 铜"),
                here(s, j) && s.standing[i] > 1 && s.gold >= asking(s, i),
              ),
            )
            .join("")) +
      "</article>"
    : "";
  const local = people
    .map(([name, line, res, label, cost], i) => {
      if (whereabouts(s, i) !== j) return "";
      const v = s.standing[i],
        ok = here(s, j);
      return `<article><b>${name} · ${titles[v]}</b>
<p>${v <= 1 ? "「旧账未清，不做生意。」" : v === 6 ? "「下回赶集，给你留个朋友价。」" : "「" + line + "」"}</p>
${
  s.metAt[i] === season(s)
    ? "本轮已会面"
    : '<div class="actions">' +
      (v < 3
        ? action(
            s,
            j,
            "peace" + i,
            "赔礼 450 铜 · 重归中立",
            ok && s.gold >= 450,
          )
        : "") +
      (v >= 2 && v < 6
        ? action(
            s,
            j,
            "help" + i,
            "相助 · " + label + " " + s[res] + "/" + cost,
            ok && s[res] >= cost,
          )
        : "") +
      action(s, j, "cross" + i, "截财 +180 铜 · 交情下降", ok && v > 0) +
      "</div>"
}</article>`;
    })
    .join("");
  return (
    market +
    local +
    "<h3>江湖行踪</h3><p>每轮每人会面一次。地图上的 ● 标记来客。交情每级影响 100 铜，结仇可赔礼。</p>" +
    people
      .map(
        ([name], i) =>
          "<p>" +
          name +
          " · " +
          titles[s.standing[i]] +
          "　" +
          lands[whereabouts(s, i)] +
          "</p>",
      )
      .join("")
  );
}
