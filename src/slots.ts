import { key, restore, backup } from "./save.ts";
import { title } from "./realms.ts";
import type { State } from "./world.ts";
type Store = Pick<Storage, "getItem" | "setItem">;
export const activeKey = key + ".active";
export const slotName = (i: number) => (i === 0 ? key : key + ".slot" + i);
export function selected(db: Store) {
  const value = Number(db.getItem(activeKey));
  return [0, 1, 2].includes(value) ? value : 0;
}
export function slot(db: Store, i: number): Store {
  if (![0, 1, 2].includes(i)) throw Error("无此档位");
  const name = (k: string) => slotName(i) + k.slice(key.length);
  return {
    getItem: (k) => db.getItem(name(k)),
    setItem: (k, v) => db.setItem(name(k), v),
  };
}
export const reserve = (db: Store, s: State) =>
  db.setItem(key + ".safe", backup(s));
export function describe(s: State) {
  return (
    title(s) +
    " · 第 " +
    (s.stage + 1) +
    " 关 · 击败 " +
    s.kills +
    " · " +
    new Date(s.time).toLocaleString("zh-CN")
  );
}
function summary(raw: string | null) {
  if (!raw) return "空档";
  try {
    return describe(restore(raw));
  } catch {
    return "数据异常，载入时尝试恢复上一份自动存档";
  }
}
export function saves(db: Store, current: number, s: State) {
  const store = slot(db, current);
  return `<h2>本机存档</h2><p>切换会先保存当前角色。各档独立结算离线进度。浏览器清理数据前请导出。</p>${[
    0, 1, 2,
  ]
    .map((i) => {
      const raw = db.getItem(slotName(i));
      return `<article><b>角色 ${i + 1} ${i === current ? "· 使用中" : ""}</b><p>${i === current ? describe(s) : summary(raw)}</p>${i === current ? "" : `<button data-do="switchSlot" data-i="${i}">${raw ? "切换" : "新建角色"}</button>`}</article>`;
    })
    .join("")}
 <h3>角色 ${current + 1} 的备份</h3>${[".safe", ".prev"]
   .map((suffix, i) => {
     const raw = store.getItem(key + suffix);
     return `<article><b>${i ? "上一份自动存档" : "最近一次覆盖前"}</b><p>${summary(raw)}</p><button data-do="recover" data-i="${i}" ${raw ? "" : "disabled"}>恢复备份</button></article>`;
   })
   .join("")}`;
}
