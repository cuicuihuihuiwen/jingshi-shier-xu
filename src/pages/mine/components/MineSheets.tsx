import { Empty, Sheet, Tag } from "@/components/base/ui";
import { useApp } from "@/app/store";
import { SPOTS } from "@/mocks/spots";
import { MONTHS } from "@/mocks/months";

export type MineSheetKind = "poster" | "favorite" | "foot" | null;

const TITLES: Record<Exclude<MineSheetKind, null>, string> = {
  poster: "我的海报",
  favorite: "我的收藏",
  foot: "打卡足迹",
};

/** 四项入口共用的弹层：海报 / 收藏 / 足迹。全部原地展示，不跳转页面 */
export default function MineSheets({ kind, onClose }: { kind: MineSheetKind; onClose: () => void }) {
  const { favorites, checkins, showToast } = useApp();

  const favSpots = SPOTS.filter((s) => favorites.includes(s.id));
  const footSpots = checkins
    .map((id) => SPOTS.find((s) => s.id === id))
    .filter(Boolean)
    .slice(0, 12) as typeof SPOTS;
  const posterSpots = favSpots.slice(0, 4);

  return (
    <Sheet open={kind !== null} onClose={onClose} title={kind ? TITLES[kind] : ""}>
      {kind === "poster" ? (
        posterSpots.length ? (
          <div className="grid grid-cols-2 gap-2.5">
            {posterSpots.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => showToast(`${s.name} · 海报已生成，可长按保存`)}
                className="overflow-hidden rounded-card border border-border bg-card text-left shadow-card transition active:scale-[0.98]"
              >
                <div className="relative aspect-[3/4]">
                  <img src={s.image} alt={s.name} className="h-full w-full object-cover object-top" />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />
                  <p className="absolute bottom-1.5 left-2 right-2 font-display text-[10px] leading-tight text-white">
                    {s.name}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <Empty text="还没有生成过海报，去创作坊试试" />
        )
      ) : null}

      {kind === "favorite" ? (
        favSpots.length ? (
          <div className="flex flex-col gap-2.5">
            {favSpots.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => showToast(`${s.name} · 已收藏`)}
                className="flex items-center gap-3 rounded-card border border-border bg-card p-2.5 text-left shadow-card transition active:scale-[0.99]"
              >
                <div className="relative size-[76px] shrink-0 overflow-hidden rounded-[12px] bg-muted">
                  <img src={s.image} alt={s.name} className="h-full w-full object-cover object-top" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display truncate text-[14px] font-semibold text-foreground">{s.name}</h3>
                  <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                    {s.area} · {s.category}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1">
                    {s.tags.slice(0, 2).map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                    <span className="ml-0.5 flex items-center gap-0.5 text-[10px] text-muted-foreground">
                      <i className="ri-time-line" />
                      {s.bestTime}
                    </span>
                  </div>
                </div>
                <i className="ri-arrow-right-s-line shrink-0 text-lg text-muted-foreground/60" />
              </button>
            ))}
          </div>
        ) : (
          <Empty text="还没有收藏，点位详情页可以收藏" />
        )
      ) : null}

      {kind === "foot" ? (
        footSpots.length ? (
          <div className="rounded-card border border-border bg-card shadow-card">
            {footSpots.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => showToast(`${s.name} · 打卡记录`)}
                className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition active:bg-muted/40 ${
                  i === footSpots.length - 1 ? "" : "border-b border-border/70"
                }`}
              >
                <img src={s.image} alt={s.name} className="size-9 shrink-0 rounded-[8px] object-cover object-top" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium text-foreground">{s.name}</p>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">
                    {MONTHS[s.monthId - 1].num} {MONTHS[s.monthId - 1].name} · 已打卡
                  </p>
                </div>
                <i className="ri-checkbox-circle-fill text-primary" />
              </button>
            ))}
          </div>
        ) : (
          <Empty text="还没有打卡记录，去点位完成 AR 打卡" />
        )
      ) : null}
    </Sheet>
  );
}