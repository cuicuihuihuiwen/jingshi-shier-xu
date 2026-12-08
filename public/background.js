// 点击扩展图标：开一个 2752×688 的无标签页窗口（内容区尺寸由页面自身再校准一次）。
// 已开着就聚焦到已有窗口，不重复开。
const TARGET_W = 2752;
const TARGET_H = 688;

async function openKiosk() {
  const pageUrl = chrome.runtime.getURL("index.html");
  const tabs = await chrome.tabs.query({});
  const found = tabs.find((t) => t.url && t.url.startsWith(pageUrl));

  if (found) {
    await chrome.windows.update(found.windowId, { focused: true });
    await chrome.tabs.update(found.id, { active: true });
    return;
  }

  await chrome.windows.create({
    url: pageUrl,
    type: "popup",
    width: TARGET_W,
    height: TARGET_H,
    left: 0,
    top: 0,
    focused: true,
  });
}

// 安装/更新时打一条日志，便于确认扩展已被浏览器加载
chrome.runtime.onInstalled.addListener((d) => {
  console.log("[京时] 已加载", d.reason, chrome.runtime.getURL("index.html"));
});

chrome.action.onClicked.addListener(() => {
  openKiosk().catch((err) => console.error("[京时] 打开失败", err));
});
