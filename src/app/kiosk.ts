/**
 * 离线看板模式：整站按 1200×300 的设计画布排版，再等比放大铺满窗口。
 * 目标机位 2752×688（4:1），放大倍率 ≈ 2.2933，字因此保持设计比例而不是变得极小。
 * 浏览器窗口若被系统限制尺寸，脚本会按浏览器边框差值把外框补到正好 2752×688。
 */
export const KIOSK_W = 1200;
export const KIOSK_H = 300;

export function isKiosk() {
  if (typeof location === "undefined") return false;
  if (location.protocol === "chrome-extension:" || location.protocol === "file:") return true;
  return new URLSearchParams(location.search).has("kiosk");
}

export function installKioskStage() {
  const root = document.documentElement;
  root.classList.add("kiosk");

  const fit = () => {
    const k = Math.min(window.innerWidth / KIOSK_W, window.innerHeight / KIOSK_H);
    root.style.setProperty("--kiosk-scale", String(k));
    root.style.setProperty("--kiosk-w", `${window.innerWidth / k}px`);
    root.style.setProperty("--kiosk-h", `${window.innerHeight / k}px`);
  };
  fit();
  window.addEventListener("resize", fit);

  // Chrome 扩展窗口：把外框补到 2752×688 的内容区（标题栏差值由现场测量）
  const api = (globalThis as { chrome?: any }).chrome;
  const targetW = 2752;
  const targetH = 688;
  if (api?.windows && Math.abs(window.innerWidth - targetW) + Math.abs(window.innerHeight - targetH) > 2) {
    try {
      api.windows.getCurrent((win: { id: number }) => {
        const dw = window.outerWidth - window.innerWidth;
        const dh = window.outerHeight - window.innerHeight;
        api.windows.update(win.id, { width: targetW + dw, height: targetH + dh, left: 0, top: 0 });
      });
    } catch {
      /* 非扩展环境忽略 */
    }
  }
}
