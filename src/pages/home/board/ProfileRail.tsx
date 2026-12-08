import { useEffect, useState } from "react";
import { useApp } from "@/app/store";
import ProfileSubView, { type ProfileView } from "@/pages/home/board/ProfileViews";

/** 顶部的个人中心开关：收起时是头像胶囊，展开时收成一枚头像 + 上箭头，正好落在窄栏顶部 */
export function ProfileToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? "收起个人中心" : "展开个人中心"}
      className={`absolute right-[9px] top-[10px] z-30 flex items-center gap-[3px] rounded-full border border-white/55 bg-card/85 shadow-[0_4px_14px_rgba(0,0,0,0.16)] backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] before:absolute before:-inset-2 before:content-[''] active:scale-95 ${
        open ? "py-[4px] pl-[4px] pr-[5px]" : "py-[3px] pl-[3px] pr-[7px]"
      }`}
    >
      <span className="font-display relative grid size-[17px] shrink-0 place-items-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">
        沈
      </span>
      {open ? (
        <i className="ri-arrow-up-s-line relative text-[11px] leading-none text-muted-foreground" />
      ) : (
        <>
          <span className="relative text-[9px] leading-none text-foreground/80">沈知微</span>
          <i className="ri-arrow-down-s-line relative text-[10px] leading-none text-muted-foreground" />
        </>
      )}
    </button>
  );
}

// 四项入口：在卡片内切换到对应子页面，可随时返回
const ENTRIES: { key: ProfileView; icon: string; label: string }[] = [
  { key: "poster", icon: "ri-image-2-line", label: "我的海报" },
  { key: "fav", icon: "ri-bookmark-3-line", label: "我的收藏" },
  { key: "foot", icon: "ri-footprint-line", label: "打卡足迹" },
  { key: "feedback", icon: "ri-feedback-line", label: "意见反馈" },
];

/** 展开后的个人中心：一条可上下滑动的窄竖栏 */
export default function ProfileRail({ open }: { open: boolean }) {
  const { favorites, checkins, collected, showToast, replaySplash } = useApp();
  const [remind, setRemind] = useState(true);
  const [autoTone, setAutoTone] = useState(true);
  const [view, setView] = useState<ProfileView | null>(null);

  // 卡片收起时回到个人中心主界面，下次展开仍从主界面开始
  useEffect(() => {
    if (!open) setView(null);
  }, [open]);

  return (
    <section className="flex h-full w-full flex-col overflow-hidden rounded-[14px] border border-white/45 bg-card/55 shadow-[0_10px_26px_rgba(0,0,0,0.14)] backdrop-blur-md">
      {view ? (
        <ProfileSubView view={view} onBack={() => setView(null)} />
      ) : (
      <div
        className={`no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-[5px] pb-[7px] pt-[36px] transition-opacity duration-300 ${
          open ? "opacity-100 delay-100" : "opacity-0"
        }`}
      >
        {/* 身份 */}
        <div className="flex flex-col items-center gap-[2px]">
          <div className="flex w-full items-center justify-center gap-[3px]">
            <span className="font-display grid size-[15px] shrink-0 place-items-center rounded-full bg-primary/12 text-[7.5px] font-semibold leading-none text-primary">
              沈
            </span>
            <p className="truncate text-[8.5px] font-semibold leading-none text-foreground">沈知微</p>
          </div>
          <span className="rounded-full bg-primary/10 px-[5px] py-[1px] text-[6px] leading-none text-primary">时序行者</span>
          <p className="px-[1px] text-center text-[5.5px] leading-[1.4] text-foreground/70">
            循时序游赏，把京城走成一卷画
          </p>
          <p className="text-[6px] leading-none text-muted-foreground/80">2026.02 加入京时</p>
        </div>

        {/* 三格统计 */}
        <div className="mt-[6px] flex flex-col gap-[2px]">
          {[
            { label: "打卡", value: checkins.length },
            { label: "收藏", value: favorites.length },
            { label: "印章", value: collected.length },
          ].map((s) => (
            <div
              key={s.label}
              className="flex items-baseline justify-between rounded-[5px] bg-card/75 px-[4px] py-[3px]"
            >
              <span className="font-display text-[10px] font-semibold leading-none text-foreground">{s.value}</span>
              <span className="text-[6px] leading-none text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>

        {/* 我的内容 */}
        <div className="mt-[6px] flex flex-col gap-[3px]">
          {ENTRIES.map((e) => {
            const meta =
              e.key === "poster"
                ? `${favorites.length} 张`
                : e.key === "fav"
                  ? `${favorites.length} 处点位`
                  : e.key === "foot"
                    ? `${checkins.length} 条记录`
                    : "与京时同行";
            return (
              <button
                key={e.key}
                type="button"
                onClick={() => setView(e.key)}
                className="flex flex-col items-center gap-[2px] rounded-[7px] bg-card/75 px-[2px] py-[4px] transition active:scale-95"
              >
                <span className="grid size-[16px] place-items-center rounded-full bg-primary/10 text-primary">
                  <i className={`${e.icon} text-[9px] leading-none`} />
                </span>
                <span className="whitespace-nowrap text-[6.5px] leading-none text-foreground/85">{e.label}</span>
                <span className="px-[1px] text-center text-[5px] leading-[1.3] text-muted-foreground">{meta}</span>
              </button>
            );
          })}
        </div>

        {/* 设置 */}
        <div className="mt-[6px] flex flex-col gap-[3px]">
          {[
            { key: "remind", icon: "ri-notification-3-line", label: "时令提醒", sub: "每月新景更新时通知我", on: remind },
            { key: "auto", icon: "ri-palette-line", label: "自动切换时令色", sub: "随月份更换界面主色", on: autoTone },
          ].map((s) => (
            <button
              key={s.key}
              type="button"
              role="switch"
              aria-checked={s.on}
              onClick={() => {
                if (s.key === "remind") {
                  setRemind(!remind);
                  showToast(remind ? "已关闭时令提醒" : "已开启时令提醒");
                } else {
                  setAutoTone(!autoTone);
                  showToast(autoTone ? "已改为手动换色" : "已跟随月份自动换色");
                }
              }}
              className="flex flex-col items-center gap-[2px] rounded-[7px] border border-border/60 bg-card/50 px-[2px] py-[4px] transition active:scale-95"
            >
              <i className={`${s.icon} text-[9px] leading-none ${s.on ? "text-primary" : "text-muted-foreground"}`} />
              <span className="whitespace-nowrap text-[6px] leading-none text-foreground/80">{s.label}</span>
              <span className="mt-[1px] px-[1px] text-center text-[5px] leading-[1.35] text-muted-foreground/85">
                {s.sub}
              </span>
              <span
                className={`relative mt-[1px] h-[9px] w-[17px] rounded-full transition ${s.on ? "bg-primary" : "bg-muted"}`}
              >
                <span
                  className={`absolute top-[1.5px] size-[6px] rounded-full bg-card shadow transition-all ${
                    s.on ? "left-[9.5px]" : "left-[1.5px]"
                  }`}
                />
              </span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              replaySplash();
              showToast("启动页重播中");
            }}
            className="flex flex-col items-center gap-[2px] rounded-[7px] border border-border/60 bg-card/50 px-[2px] py-[4px] transition active:scale-95"
          >
            <i className="ri-play-circle-line text-[10px] leading-none text-primary" />
            <span className="whitespace-nowrap text-[6px] leading-none text-foreground/80">重看启动页</span>
            <span className="mt-[1px] px-[1px] text-center text-[5px] leading-[1.35] text-muted-foreground/85">
              再看一次序章动画
            </span>
          </button>

          <button
            type="button"
            onClick={() => showToast("京时·十二序 · 版本 1.0.0 · 首都时令文旅")}
            className="flex flex-col items-center gap-[2px] rounded-[7px] border border-border/60 bg-card/50 px-[2px] py-[4px] transition active:scale-95"
          >
            <i className="ri-information-line text-[9px] leading-none text-primary" />
            <span className="whitespace-nowrap text-[6px] leading-none text-foreground/80">关于京时·十二序</span>
            <span className="mt-[1px] px-[1px] text-center text-[5px] leading-[1.35] text-muted-foreground/85">
              版本 1.0.0 · 首都时令文旅
            </span>
          </button>
        </div>

        <p className="mt-[7px] px-[1px] text-center text-[5px] leading-[1.5] text-muted-foreground/70">
          循十二时序，赴京城之约
          <br />
          四时流转，定格京华
        </p>
      </div>
      )}
    </section>
  );
}