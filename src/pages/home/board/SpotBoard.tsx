import { useEffect, useState } from "react";
import { useApp } from "@/app/store";
import { MONTH_PALETTES } from "@/app/theme";
import { backupsOfMonth, spotsOfMonth } from "./scope";
import SpotDetail, { seedThread, type Thread } from "./SpotDetail";

type Props = {
  /** 个人中心展开时，这里收成一条只露图的窄胶卷 */
  compact?: boolean;
  /** 窄条里点开点位时，先请上层把个人中心收回，再展开详情 */
  onRequestExpand?: () => void;
};

/** 右侧：当月推荐 + 备选，横向长条卡，一屏露出 3 个半，其余上滑 */
export default function SpotBoard({ compact = false, onRequestExpand }: Props) {
  const { month, favorites, toggleFavorite } = useApp();
  const spots = [...spotsOfMonth(month.id), ...backupsOfMonth(month.id)];
  const palette = MONTH_PALETTES[month.id - 1];
  const [detailId, setDetailId] = useState<string | null>(null);
  const [threads, setThreads] = useState<Record<string, Thread>>({});

  // 被挤成窄条时不适合看详情，先退回列表，避免内容被压变形
  useEffect(() => {
    if (compact) setDetailId(null);
  }, [compact]);

  const detail = detailId ? spots.find((s) => s.id === detailId) : undefined;

  const openSpot = (id: string) => {
    if (!compact) {
      setDetailId(id);
      return;
    }
    onRequestExpand?.();
    window.setTimeout(() => setDetailId(id), 140);
  };

  if (detail) {
    return (
      <SpotDetail
        spot={detail}
        thread={threads[detail.id] ?? seedThread(detail)}
        onThreadChange={(t) => setThreads((prev) => ({ ...prev, [detail.id]: t }))}
        onBack={() => setDetailId(null)}
      />
    );
  }

  if (compact) {
    return (
      <div className="no-scrollbar flex h-full min-h-full flex-col gap-[5px] overflow-y-auto">
        {spots.map((s, i) => (
          <article
            key={s.id}
            style={{ height: "calc(100% / 3.5 - 5px)" }}
            className="relative shrink-0 overflow-hidden rounded-[9px] border border-border/60 bg-card"
          >
            <button
              type="button"
              onClick={() => openSpot(s.id)}
              aria-label={`查看 ${s.name} 机位详情`}
              className="relative block h-full w-full text-left transition active:scale-[0.98]"
            >
              <img src={s.image} alt={s.name} className="h-full w-full object-cover object-top" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/10 to-transparent" />
              <span
                className="font-display absolute left-[4px] top-[4px] grid size-[13px] place-items-center rounded-full text-[7px] font-semibold text-white"
                style={{ background: `rgb(${palette.deep} / 0.8)` }}
              >
                {i + 1}
              </span>
              <p className="absolute inset-x-[3px] bottom-[4px] line-clamp-2 text-[7px] font-medium leading-tight text-white">
                {s.name}
              </p>
            </button>
          </article>
        ))}
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-full flex-col gap-[6px]">
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-[6px] overflow-y-auto">
        {spots.map((s, i) => {
          const isBackup = s.id.startsWith("b");
          const isFav = favorites.includes(s.id);
          return (
            <article
              key={s.id}
              style={{ height: "calc(100% / 3.5 - 6px)", minHeight: 92 }}
              className="relative shrink-0 overflow-hidden rounded-[11px] border border-border/70 bg-card/80 transition active:scale-[0.995]"
            >
              <button
                type="button"
                onClick={() => openSpot(s.id)}
                aria-label={`查看 ${s.name} 机位详情`}
                className="flex h-full w-full items-stretch text-left"
              >
                <div className="relative w-[38%] shrink-0 overflow-hidden">
                  <img src={s.image} alt={s.name} className="h-full w-full object-cover object-top" />
                  <span
                    className="font-display absolute left-[5px] top-[5px] grid size-[16px] place-items-center rounded-full text-[8px] font-semibold text-white"
                    style={{ background: `rgb(${palette.deep} / 0.78)` }}
                  >
                    {i + 1}
                  </span>
                  {isBackup ? (
                    <span className="absolute bottom-[5px] left-[5px] rounded-full bg-black/45 px-[5px] py-[1px] text-[6.5px] leading-none text-white backdrop-blur-sm">
                      备选
                    </span>
                  ) : null}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center gap-[5px] px-[8px] py-[7px]">
                  <p className="line-clamp-1 pr-[18px] text-[11px] font-semibold leading-none text-foreground">{s.name}</p>
                  <p className="flex items-center gap-[3px] text-[8px] leading-none text-muted-foreground">
                    <i className="ri-map-pin-2-line leading-none text-primary" />
                    <span className="truncate">
                      {s.area} · {s.category}
                    </span>
                  </p>
                  <p className="flex items-center gap-[3px] text-[8px] leading-none text-foreground/70">
                    <i className="ri-time-line shrink-0 leading-none text-primary" />
                    <span className="truncate">{s.bestTime}</span>
                  </p>
                  <p className="line-clamp-2 text-[7.5px] leading-relaxed text-muted-foreground">{s.intro}</p>

                  <div className="flex flex-wrap items-center gap-[3px]">
                    {s.tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-secondary-100 px-[5px] py-[1px] text-[6.5px] leading-none text-secondary-900"
                      >
                        {t}
                      </span>
                    ))}
                    <span className="rounded-full bg-muted px-[5px] py-[1px] text-[6.5px] leading-none text-muted-foreground">
                      人流{s.crowd}
                    </span>
                    <span className="ml-auto flex items-center gap-[1px] text-[6.5px] leading-none text-primary">
                      详情
                      <i className="ri-arrow-right-s-line leading-none" />
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(s.id)}
                aria-label={isFav ? "取消收藏" : "收藏点位"}
                className={`absolute right-[5px] top-[5px] z-10 grid size-[17px] place-items-center rounded-full text-[9px] shadow-[0_2px_6px_rgba(0,0,0,0.18)] backdrop-blur-sm transition active:scale-90 ${
                  isFav ? "bg-primary text-primary-foreground" : "bg-card/85 text-muted-foreground"
                }`}
              >
                <i className={`${isFav ? "ri-heart-fill" : "ri-heart-line"} leading-none`} />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}