export const yardLink = (page: string, label: string, style = "") =>
  `<button class="${style}" data-do="extra" data-key="${page}" data-section="${page}">${label}</button>`;
export const command = (
  key: string,
  i: number,
  label: string,
  enabled = true,
) =>
  `<button data-do="extra" data-key="${key}" data-i="${i}" ${enabled ? "" : "disabled"}>${label}</button>`;
export const secondsLeft = (deadline: number, now: number) =>
  Math.max(0, Math.ceil((deadline - now) / 10));
export const sprite = (frame: number, style: string, x: number, y: number) =>
  `<i class="yardSprite ${style}" style="left:${x}%;top:${y}%;background-position:${((frame % 4) * 100) / 3}% ${(Math.floor(frame / 4) * 100) / 3}%"></i>`;
