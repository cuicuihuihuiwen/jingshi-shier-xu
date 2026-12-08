import { useState } from "react";
import MonthWheel from "./components/MonthWheel";
import BoardPanel from "./board/BoardPanel";
import ExploreBoard from "./board/ExploreBoard";
import SpotBoard from "./board/SpotBoard";
import ProfileRail, { ProfileToggle } from "./board/ProfileRail";
import { coverOfMonth, spotsOfMonth } from "./board/scope";
import { useApp } from "@/app/store";

export default function HomePage() {
  const { month } = useApp();
  const [profileOpen, setProfileOpen] = useState(false);
  const cover = coverOfMonth(month.id);
  const spots = spotsOfMonth(month.id);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      {/* 当月景致铺满整块画屏，中间留亮、两侧压暗 */}
      <img
        key={cover}
        src={cover}
        alt={`${month.num}${month.name}当月景致`}
        className="soft-in absolute inset-0 h-full w-full object-cover object-center"
        style={{ opacity: 0.5 }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgb(var(--f-bg) / 0.96) 0%, rgb(var(--f-bg) / 0.88) 16%, rgb(var(--f-bg) / 0.5) 30%, rgb(var(--f-bg) / 0.08) 45%, rgb(var(--f-bg) / 0.08) 55%, rgb(var(--f-bg) / 0.5) 70%, rgb(var(--f-bg) / 0.88) 84%, rgb(var(--f-bg) / 0.96) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgb(var(--f-bg) / 0.6) 0%, rgb(var(--f-bg) / 0.1) 24%, rgb(var(--f-bg) / 0) 60%, rgb(var(--f-bg) / 0.3) 100%)",
        }}
      />

      {/* 三块大画面：左探索瀑布流 · 中圆盘 · 右当月推荐 */}
      <div className="relative z-10 flex min-h-0 flex-1 gap-[6px] p-[6px]">
        <div className="flex min-w-0 flex-1">
          <BoardPanel icon="ri-compass-line" title="探索" meta={`京友 ${month.name} 记录`}>
            <ExploreBoard />
          </BoardPanel>
        </div>

        {/* 中间圆盘：固定画心，点两侧任何内容都不动 */}
        <div className="flex h-full w-[31%] min-w-0 flex-col items-center justify-center">
          <img
            src="brand-icon.png"
            alt="京时·十二序 应用图标"
            className="h-[17px] w-[17px] rounded-[5px] object-cover shadow-[0_2px_6px_rgba(0,0,0,0.16)]"
            style={{ transform: "translate(-36.99px, 14.49px)" }}
          />
          <p
            className="mt-[3px] text-[8px] leading-none tracking-[0.3em] text-foreground/55"
            style={{ transform: "translate(14.49px, 0px)" }}
          >
            京时 · 十二序
          </p>
          <h1 className="font-display mt-[4px] whitespace-nowrap text-[10px] leading-none tracking-[0.06em] text-foreground/80">
            循十二时序，赴京城之约
          </h1>

          <div className="mt-[2px] flex min-h-0 w-full flex-1 items-center justify-center">
            <div className="grid aspect-square h-full max-w-[86%] place-items-center">
              <MonthWheel />
            </div>
          </div>

          <p className="mt-[2px] inline-flex items-center gap-[3px] rounded-full bg-card/60 px-[7px] py-[2px] text-[8px] leading-none text-muted-foreground backdrop-blur-[2px]">
            <i className="ri-drag-move-2-line text-[9px] leading-none text-primary" />
            转动圆盘，右侧换当月推荐
          </p>
        </div>

        <div className="relative flex min-w-0 flex-1">
          <div className="flex min-w-0 flex-1 gap-[6px]">
            <div
              className={`h-full min-w-0 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                profileOpen ? "w-[calc(50%-3px)]" : "w-full"
              }`}
            >
              <BoardPanel
                icon="ri-compass-3-line"
                title="当月推荐"
                meta={`${month.num}·${month.name} · ${spots.length} 处`}
                compact={profileOpen}
              >
                <SpotBoard compact={profileOpen} onRequestExpand={() => setProfileOpen(false)} />
              </BoardPanel>
            </div>

            <div
              className={`h-full min-w-0 overflow-hidden transition-[width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                profileOpen ? "w-[calc(50%-3px)] opacity-100" : "pointer-events-none w-0 opacity-0"
              }`}
            >
              <ProfileRail open={profileOpen} />
            </div>
          </div>

          <ProfileToggle open={profileOpen} onToggle={() => setProfileOpen((prev) => !prev)} />
        </div>
      </div>
    </div>
  );
}