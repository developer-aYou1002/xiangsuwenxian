export function setupFullScreen(refresh: () => void) {
  const button = document.getElementById("fullscreen")!;
  let active = false,
    scroll = 0;
  function show(value: boolean) {
    if (active === value) return;
    active = value;
    if (value) scroll = window.scrollY;
    document.body.classList.toggle("theater", value);
    button.setAttribute("aria-pressed", String(value));
    const label = value ? "退出全屏" : "全屏战斗";
    button.setAttribute("aria-label", label);
    button.title = label;
    if (value) refresh();
    window.scrollTo(0, value ? 0 : scroll);
  }
  function leave() {
    show(false);
    if (document.fullscreenElement)
      void document.exitFullscreen().catch(() => {});
  }
  button.addEventListener("click", () => {
    if (active) return leave();
    show(true);
    // 不提供全屏 API 的浏览器保留页内战斗模式。
    if (document.fullscreenEnabled && !document.fullscreenElement)
      void document.documentElement.requestFullscreen().catch(() => {});
  });
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) show(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && active && !document.querySelector("dialog[open]"))
      leave();
  });
}
