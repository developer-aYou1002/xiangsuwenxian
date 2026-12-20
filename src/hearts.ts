import { vow, oathPage, relation } from "./oaths.ts";
import { forgeArm, armsPage } from "./heirlooms.ts";
import { resolveLetter, letterPage } from "./personal.ts";
import { mantles } from "./allyRobes.ts";
import { realms } from "./world.ts";
import { choice, present, giftsPage } from "./affection.ts";
import type { State } from "./world.ts";
import { companions } from "./journey.ts";
import { professions } from "./followers.ts";
import { portrait } from "./portrait.ts";
export const profiles = [
  [
    "火",
    "爽直护短",
    "寨门失火后，她带着父亲的枪做了三年镖师。如今每到一处驿站，都会翻一遍旧镖簿。",
  ],
  [
    "木",
    "温和而固执",
    "她出身云关药圃。幼时靠一盏石灯认药，至今仍会给买不起药的人留一盏灯。",
  ],
  [
    "风",
    "寡言敏锐",
    "曾是林场守夜人。他认得断箭上那道错刻的羽纹，那是失踪的兄长教他的记号。",
  ],
  [
    "土",
    "谨慎守诺",
    "师父封山前交给她一盒空白符纸。她独守剑冢七年，始终没等到换班的人。",
  ],
  [
    "冰",
    "清冷念旧",
    "冰湖驿站的末代信使。湖底半封家书上的字迹，竟和她年少时一模一样。",
  ],
  [
    "水",
    "旷达好奇",
    "在渡船上长大的乐师，能凭桨声辨认水道。她循着失传的曲谱回到了旧渡口。",
  ],
  [
    "木",
    "仁厚果决",
    "山村采药人家的女儿。救下追兵之后，她被逐出师门，独自在山脚支起了药棚。",
  ],
  [
    "暗",
    "机警多疑",
    "曾替州府摹写公文。逃出密库的那夜，她看见通缉自己的告示上盖着两枚官印。",
  ],
  [
    "土",
    "沉稳坦荡",
    "自小跟着石匠修塔。山崩那日，她用一面裂盾撑住门洞，让村人从身后逃生。",
  ],
  [
    "毒",
    "好胜爱钻研",
    "师父把最后一张药方拆成了香灰和瘴气。她守在竹林，每天记下风向和虫鸣。",
  ],
  [
    "金",
    "洒脱惜才",
    "她曾替铸剑师给名剑刻字。离开剑炉时，只带走一把无人愿意署名的剑。",
  ],
  [
    "幻",
    "狡黠重情",
    "山神庙里最后一只守灯狐。她把受过的恩情折成纸狐，每逢月圆便点灯寻人。",
  ],
] as const;
export function leaf(i: number | "List", label: string) {
  return (
    '<button data-do="extra" data-section="heart' +
    i +
    '" data-key="heart' +
    i +
    '">' +
    label +
    "</button>"
  );
}
export function book(s: State, key: string) {
  const [page, cmd = ""] = key.slice(5).split("-");
  const i = Number(page);
  const back =
    '<div class="actions"><button data-do="extra" data-section="team" data-key="team">返回道友</button></div>';
  if (!s.bond[i] || !Number.isInteger(i) || key === "heartList")
    return (
      "<h2>情缘簿</h2>" +
      back +
      "<p>结识后解锁生平。未遇之人可在道友页循线寻访。</p>" +
      companions
        .map(([name], j) =>
          s.bond[j]
            ? '<article><i class="' +
              portrait(j + 4) +
              '"></i><b>' +
              name +
              " · " +
              professions[j] +
              "</b><p>" +
              profiles[j][0] +
              "灵根 · " +
              profiles[j][1] +
              " · 好感 " +
              s.bond[j] +
              "/5 · " +
              relation(s, j) +
              "</p>" +
              leaf(j, "翻阅") +
              "</article>"
            : "<article>未结识 · " + (j < 4 ? name : "隐世奇遇") + "</article>",
        )
        .join("")
    );
  if (/^give[0-3]$/.test(cmd)) present(s, i, Number(cmd.slice(4)));
  resolveLetter(s, i, cmd);
  if (cmd === "forge") forgeArm(s, i);
  if (/^seal[012]$/.test(cmd)) vow(s, i, Number(cmd.slice(4)));
  if (cmd === "robe") s.showMantles = !s.showMantles;
  const [root, trait, history] = profiles[i];
  const [name, skill, line] = companions[i];
  return `<h2>情缘簿 · ${name}</h2><div class="actions">${leaf("List", "返回情缘簿")}</div>
<article><i class="${portrait(i + 4)}"></i><b>${professions[i]} · ${root}灵根 · ${trait}</b><p>好感 ${s.bond[i]}/5 · ${skill}</p><p>${history}</p>${s.bond[i] >= 3 ? "「" + line + "」" : ""}</article>${oathPage(s, i, cmd)}${letterPage(s, i)}${armsPage(s, i)}${giftsPage(s, i)}<article><b>境界外观 · ${realms[s.allyRealm[i]]} · ${mantles[s.allyRealm[i]]}</b><p>每次突破随灵根显色。${mantles.join(" → ")}</p>${choice(i, "robe", s.showMantles ? "隐藏全队境界外观" : "显示全队境界外观")}</article>`;
}
