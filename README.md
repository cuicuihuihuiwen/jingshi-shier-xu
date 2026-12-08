# 京时·十二序 · 离线看板（Chrome 扩展）

《京时·十二序》以十二个月时序串联北京当季限定景色、文博活动与小众出片机位，配套 AR 古建识读、时令数字集章与国风海报。

本仓库在原始 React 应用基础上做了**离线化改造**，可直接打包成 **Chrome / Edge 扩展**，在 **2752×688（4:1）** 的屏幕上全屏运行，全程不访问网络。

## 直接下载

现成的扩展包在 [Releases · v1.0.0](https://github.com/cuicuihuihuiwen/jingshi-shier-xu/releases/tag/v1.0.0):

- [jingshi-shier-xu-extension-v1.0.0.zip](https://github.com/cuicuihuihuiwen/jingshi-shier-xu/releases/download/v1.0.0/jingshi-shier-xu-extension-v1.0.0.zip) · 5.2 MB · sha256 `b80c92c47889b25578b0d3b89740aa7dcee91e8ae87f01a9bebe13fcdb700ac8`

解压后在 `chrome://extensions` 里「加载已解压的扩展程序」选中解压目录即可。
## 快速开始

```bash
pnpm install          # 或 npm install
pnpm build            # 产物在 out/，同时就是可加载的扩展目录
```

然后在 Chrome / Edge 打开 `chrome://extensions`（Edge 为 `edge://extensions`）：

1. 打开右上角「开发者模式」
2. 点「加载已解压的扩展程序」，选择 `out/` 目录
3. 点工具栏上的「京时」图标 → 自动打开 2752×688 的无标签页窗口

> 也可以直接把 `out/index.html` 拖进浏览器，同样能跑（file:// 下自动使用 HashRouter）。

## 2752×688 是怎么来的

`src/app/kiosk.ts` 把整站按 **1200×300** 的设计画布排版，再用 `transform: scale()` 等比放大铺满窗口：

- 扩展页面 / `file://` 打开时自动启用；网页调试时加 `?kiosk=1` 预览
- 放大倍率 = `min(窗口宽/1200, 窗口高/300)`；窗口正好 2752×688 时倍率 ≈ 2.2933
- 扩展窗口打开后，页面会用 `chrome.windows.update` 把**内容区**补到精确的 2752×688（浏览器边框差值现场测量）

## 离线化做了什么

| 项目 | 原状态 | 现在 |
| --- | --- | --- |
| 字体 | Google Fonts（Noto Sans/Serif SC） | 系统字体栈：宋体 / 微软雅黑，零网络请求 |
| 图标 | Font Awesome + RemixIcon CDN | `remixicon` npm 包，随包本地打进 |
| 图片 | `readdy.ai` 占位图（62 张，需联网） | `public/img/*.jpg` 本地生成 56 张季节山水 |
| 反馈表单 | POST 到 readdy 线上接口 | 写入 `localStorage`，交互不变 |
| 路由 | BrowserRouter | 扩展/file 下自动切换 HashRouter |
| 资源路径 | `/assets/...` 绝对路径 | Vite `base: './'`，扩展内相对路径可用 |

## 目录

```
src/
  app/kiosk.ts        离线看板：1200×300 → 2752×688 等比放大
  app/store.tsx       全局状态（收藏 / 打卡 / 集章 / 帖子，localStorage 持久化）
  app/theme.ts        12 套月令配色
  pages/              首页 / 单月 / 机位 / 集章馆 / AI 拍照 / 探索 / 我的 / 搜索 / AR
  flash/              生成式落地页模块（当前未被路由引用）
public/
  manifest.json       MV3 清单
  background.js       点击图标开 2752×688 窗口
  icons/              16/32/48/128 图标
  img/                本地生成的季节配图
tools/
  gen_images.py       生成 public/img 的配图
  shot.mjs            无头浏览器截图（2752×688 验证）
  test-extension.mjs  加载扩展并检查网络请求 / 控制台
```

## 技术栈

Vite 8 · React 19 · TypeScript · React Router 7 · Tailwind 3 · RemixIcon

## 说明

- 配图是按月份色板程序化生成的抽象山水，**不是实拍照片**；替换 `public/img/*.jpg` 即可换成真实图片。
- 地图链接指向 Google Maps，离线点击无效，联网时可用。
- `src/flash/` 是早期生成的营销落地页，未被路由使用，保留仅作参考。
