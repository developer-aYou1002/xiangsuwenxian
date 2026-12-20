import type { State } from "./world.ts";
import type Phaser from "phaser";
export const skies = ["晴", "雨", "雷暴", "雪", "雾"];
export const period = (s: State) => Math.floor(s.elapsedTicks / 600);
export const weather = (s: State) => period(s) % 5;
export const night = (s: State) => period(s) % 6 >= 3;
export const skyName = (s: State) =>
  (night(s) ? "夜" : "昼") + " · " + skies[weather(s)];
export const until = (s: State, span: number) =>
  Math.ceil((span - (s.elapsedTicks % span)) / 10);
export function elementBoost(s: State) {
  const k = weather(s);
  if (s.path === 4) return k === 2 ? 25 : k === 1 ? 12 : 0;
  if (s.path === 7) return k === 3 ? 25 : k === 4 ? 12 : 0;
  return 0;
}
export function outlook(s: State) {
  return `<article><b>${skyName(s)} · ${until(s, 600)} 秒后转${skies[(period(s) + 1) % 5]}</b>
<p>每 60 秒换天，每 3 分钟昼夜交替。暂停冻结，离线按挂机时间推进。</p>
<p>${until(s, 1800)} 秒后${night(s) ? "天明" : "入夜"}</p><p>雷修逢雨 +12%，雷暴 +25%。冰修遇雾 +12%，落雪 +25%。主角流派攻击与雷链生效。</p><b>当前天象增伤 +${elementBoost(s)}%</b></article>
<h3>未来五段</h3>${Array.from({ length: 5 }, (_, i) => {
    const n = period(s) + i + 1;
    return `<p>${until(s, 600) + i * 60} 秒后　${n % 6 >= 3 ? "夜" : "昼"} · ${skies[n % 5]}</p>`;
  }).join("")}`;
}
export function paintSky(s: State, g: Phaser.GameObjects.Graphics, t: number) {
  const k = weather(s),
    dark = night(s);
  g.clear();
  if (dark) g.fillStyle(0x0a1245, 0.38).fillRect(0, 0, 960, 320);
  if (dark)
    for (let i = 0; i < 32; i++)
      g.fillStyle(0xfffadb, 0.8).fillRect((i * 197) % 960, (i * 71) % 96, 3, 3);
  g.fillStyle(dark ? 0xe7faff : 0xffdc89, 0.84).fillCircle(220, 56, 18);
  if (dark) g.fillStyle(0x23325c).fillCircle(227, 50, 15);
  if (k === 2 && t % 4500 < 720) {
    const x = 300 + ((Math.floor(t / 4500) * 257) % 480);
    g.lineStyle(4, 0xc5faff, 0.9 * (1 - (t % 4500) / 720))
      .beginPath()
      .moveTo(x, 0)
      .lineTo(x - 36, 62)
      .lineTo(x - 9, 62)
      .lineTo(x - 49, 140)
      .strokePath();
  }
  if (k === 4)
    for (let i = 0; i < 12; i++)
      g.fillStyle(0xd4f5ff, 0.14).fillEllipse(
        ((i * 313 + t / 40) % 1460) - 250,
        95 + ((i * 67) % 165),
        520,
        32 + (i % 3) * 14,
      );
  if (k === 3 || k === 1 || k === 2)
    for (let i = 0; i < 75; i++) {
      const snow = k === 3;
      const x = Math.round(
        (i * 223 +
          1080 -
          ((t / (snow ? 40 : 16)) % 1080) +
          12 * Math.sin(t / 570 + i)) %
          1080,
      );
      const y = Math.round((i * 47 + t * (snow ? 0.04 : 0.34)) % 320);
      if (snow)
        g.fillStyle(0xf3ffff, 0.84).fillRect(x, y, 3 + (i % 4), 3 + (i % 4));
      else g.lineStyle(2, 0xacf0ff, 0.6).lineBetween(x, y, x - 4, y + 20);
    }
}
