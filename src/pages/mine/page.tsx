import { useState } from "react";
import { Sheet } from "@/components/base/ui";
import { useApp } from "@/app/store";
import MineProfileCard from "@/pages/mine/components/MineProfileCard";
import MineSheets, { type MineSheetKind } from "@/pages/mine/components/MineSheets";
import StampGallery from "@/pages/mine/components/StampGallery";

export default function MinePage() {
  const { favorites, checkins, collected, showToast, replaySplash } = useApp();
  const [sheet, setSheet] = useState<MineSheetKind>(null);
  const [stampsOpen, setStampsOpen] = useState(false);
  const [about, setAbout] = useState(false);
  const [remind, setRemind] = useState(true);
  const [autoTone, setAutoTone] = useState(true);

  const entries = [
    { key: "poster", icon: "ri-image-2-line", label: "我的海报", meta: `${favorites.length} 张` },
    { key: "favorite", icon: "ri-bookmark-3-line", label: "我的收藏", meta: `${favorites.length} 处点位` },
    { key: "foot", icon: "ri-footprint-line", label: "打卡足迹", meta: `${checkins.length} 条记录` },
    { key: "feedback", icon: "ri-feedback-line", label: "意见反馈", meta: "与京时同行" },
  ] as const;

  return (
    <div className="px-4 pt-4">
      {/* 纯展示标题：不可点击，不跳转任何页面 */}
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="font-display text-[19px] font-semibold leading-none text-foreground">我的</h2>
          <p className="mt-2 text-[10px] leading-none text-muted-foreground">时序行者 · 京华十二序</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[9px] leading-none text-primary">
          <i className="ri-shield-check-line text-[10px] leading-none" />
          个人中心
        </span>
      </div>

      <MineProfileCard />

      {/* 集章进度：点一下原地展开十二枚印章，不跳页 */}
      <button
        type="button"
        onClick={() => setStampsOpen((v) => !v)}
        aria-expanded={stampsOpen}
        aria-label="集章进度"
        className="mt-3 flex w-full items-center gap-3 rounded-[16px] border border-border bg-card px-3.5 py-3 text-left shadow-card transition active:scale-[0.99]"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
          <i className="ri-award-line text-[16px] leading-none" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium leading-none text-foreground">集章进度</p>
          <p className="mt-1.5 truncate text-[9px] leading-none text-muted-foreground">
            已收集 {collected.length} 枚 / 共 12 枚
          </p>
        </div>
        <i
          className={`ri-arrow-down-s-line shrink-0 text-[16px] leading-none text-muted-foreground transition-transform duration-500 ${
            stampsOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          stampsOpen ? "mt-2.5 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <StampGallery />
        </div>
      </div>

      {/* 四个入口：2×2 双列卡，左图标右文字 */}
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        {entries.map((e) => (
          <button
            key={e.key}
            type="button"
            onClick={() => {
              if (e.key === "feedback") {
                showToast("反馈已记录，我们会按月整理");
                return;
              }
              setSheet(e.key);
            }}
            className="flex items-center gap-2 rounded-[16px] border border-border bg-card px-3 py-3 text-left shadow-card transition active:scale-[0.98]"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-muted text-primary">
              <i className={`${e.icon} text-[13px] leading-none`} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium leading-none text-foreground">{e.label}</p>
              <p className="mt-1.5 truncate text-[9px] leading-none text-muted-foreground">{e.meta}</p>
            </div>
          </button>
        ))}
      </div>

      {/* 设置：一张整卡，内部用分隔线分四行 */}
      <section className="mt-2.5 overflow-hidden rounded-[16px] border border-border bg-card shadow-card">
        <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium leading-none text-foreground">时令提醒</p>
            <p className="mt-1.5 truncate text-[9px] leading-none text-muted-foreground">每月新景更新时通知我</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={remind}
            aria-label="时令提醒"
            onClick={() => {
              setRemind((v) => !v);
              showToast(remind ? "已关闭时令提醒" : "已开启时令提醒");
            }}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${remind ? "bg-primary" : "bg-muted"}`}
          >
            <span
              className={`absolute top-[3px] size-[18px] rounded-full bg-card shadow transition-all ${
                remind ? "left-[24px]" : "left-[3px]"
              }`}
            />
          </button>
        </div>

        <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium leading-none text-foreground">自动切换时令色</p>
            <p className="mt-1.5 truncate text-[9px] leading-none text-muted-foreground">随月份更换界面主色</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoTone}
            aria-label="自动切换时令色"
            onClick={() => {
              setAutoTone((v) => !v);
              showToast(autoTone ? "已改为手动换色" : "已跟随月份自动换色");
            }}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${autoTone ? "bg-primary" : "bg-muted"}`}
          >
            <span
              className={`absolute top-[3px] size-[18px] rounded-full bg-card shadow transition-all ${
                autoTone ? "left-[24px]" : "left-[3px]"
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            replaySplash();
            showToast("启动页重播中");
          }}
          className="flex w-full items-center gap-3 border-b border-border/60 px-4 py-3.5 text-left transition active:bg-muted/40"
        >
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium leading-none text-foreground">重看启动页</p>
            <p className="mt-1.5 truncate text-[9px] leading-none text-muted-foreground">再看一次时序小晷的序章动画</p>
          </div>
          <i className="ri-play-circle-line shrink-0 text-[18px] leading-none text-primary" />
        </button>

        <button
          type="button"
          onClick={() => setAbout(true)}
          className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-muted/40"
        >
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium leading-none text-foreground">关于京时·十二序</p>
            <p className="mt-1.5 truncate text-[9px] leading-none text-muted-foreground">版本 1.0.0 · 首都时令文化数字文旅</p>
          </div>
          <i className="ri-arrow-right-s-line shrink-0 text-[16px] leading-none text-muted-foreground" />
        </button>
      </section>

      <p className="mt-5 pb-5 text-center text-[9px] leading-relaxed text-muted-foreground/80">
        循十二时序，赴京城之约 · 四时流转，定格京华
      </p>

      <MineSheets kind={sheet} onClose={() => setSheet(null)} />

      <Sheet open={about} onClose={() => setAbout(false)} title="关于京时">
        <div className="pb-1">
          <p className="font-display text-[15px] font-semibold text-foreground">京时·十二序</p>
          <p className="mt-1 text-[10px] text-muted-foreground">首都时令文化数字文旅 · 四时流转，定格京华</p>
          <p className="mt-3 text-[11px] leading-relaxed text-foreground/80">
            以十二个月为时序主线，串联北京当季限定景色、文博活动与小众出片机位，配合 AR 古建识读、时令数字集章与国风海报，让用户跟着时节读懂北京。
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-foreground/80">
            古建与文博内容参考故宫博物院、首都博物馆、北京中轴线申遗保护中心等官方公开资料；花期、人流与开放时间会随季节调整，出发前请以官方渠道为准。
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {["时序导览", "出片札记", "AR 识读", "数字集章", "国风海报"].map((t) => (
              <span key={t} className="rounded-full bg-primary/10 px-2 py-1 text-[9px] text-primary">
                {t}
              </span>
            ))}
          </div>
        </div>
      </Sheet>
    </div>
  );
}