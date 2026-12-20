import { restore } from "./save.ts";
import { describe } from "./slots.ts";
import type { State } from "./world.ts";
export const maxTransfer = 256 * 1024;
export const portable = (s: State) =>
  JSON.stringify({ game: "像素问仙", format: 1, state: s });
export function decode(raw: string) {
  if (raw.length > maxTransfer) throw Error("超出存档大小");
  const data = JSON.parse(raw);
  if (data?.game === undefined) return restore(raw);
  if (data.game !== "像素问仙" || data.format !== 1)
    throw Error("迁移文件版本不支持");
  return restore(JSON.stringify(data.state));
}
export function comparison(old: State, next: State, n: number) {
  const older =
    next.time < old.time || next.kills < old.kills || next.laps < old.laps;
  return (
    (older ? "注意，传入存档时间更早或部分进度较低。\n" : "") +
    "本机角色 " +
    (n + 1) +
    " · " +
    describe(old) +
    "\n传入 · " +
    describe(next) +
    "\n替换当前档并保留覆盖前备份？不会合并进度或重复结算离线奖励。"
  );
}
export const transferPage = `<h2>跨端迁移</h2><p>当前角色可用 JSON 文件或完整文本迁移。在另一台设备选择目标角色，再载入文件或粘贴文本。仅在本机处理，不会自动同步。</p>
<div class="actions research"><button data-do="sendFile">下载迁移文件</button><button data-do="import">载入文件</button></div>
<textarea id="transferText" aria-label="迁移文本" spellcheck="false" placeholder="粘贴完整迁移文本"></textarea>
<div class="actions research"><button data-do="copySave">复制当前进度</button><button data-do="fromText">校验并载入</button></div><p id="transferStatus" role="status"></p>`;
