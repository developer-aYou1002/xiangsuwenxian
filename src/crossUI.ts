export const door =
  '<button data-do="extra" data-key="cross" data-section="cross">跨界探索</button>';
export function control(key: string, i: number, label: string, ok = true) {
  return `<button data-do="extra" data-key="cross${key}" data-i="${i}" ${ok ? "" : "disabled"}>${label}</button>`;
}
export const tab = (key: string, label: string) =>
  '<button data-do="extra" data-section="cross' +
  key +
  '" data-key="cross' +
  key +
  '">' +
  label +
  "</button>";
export const header = (label: string, n: number) =>
  "<h2>" +
  label +
  '</h2><div class="actions">' +
  tab("", "返回跨界") +
  "</div><p>界源 " +
  n +
  "</p>";
