import { useState } from "react";
import { Link } from "react-router-dom";
import { Sheet } from "@/components/base/ui";
import { useApp } from "@/app/store";
import { STAMPS } from "@/mocks/activities";
import { MONTHS } from "@/mocks/months";
import { SPOTS } from "@/mocks/spots";
import { MONTH_PALETTES } from "@/app/theme";

export default function StampsPage() {
  const { collected, checkins, showToast } = useApp();
  const [openId, setOpenId] = useState<number | null>(null);
  const active = STAMPS.find((s) => s.monthId === openId);
  const done = collected.length;
  const allDone = done >= 12;

  return (
    <div className="px-4 pt-4">
      <div className="rounded-card border border-border bg-card p-4 shadow-card">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-[18px] font-semibold text-foreground">集章馆</h1>
            <p className="mt-1 text-[11px] text-muted-foreground">按十二时序收集「时令印章」，集齐可启长卷</p>
          </div>
          <div className="text-right">
            <p className="font-display text-[22px] font-semibold leading-none text-primary">
              {done}
              <span className="text-[11px] text-muted-foreground">/12</span>
            </p>
            <p className="mt-1 text-[10px] text-muted-foreground">已收集</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(done / 12) * 100}%` }} />
        </div>
        <div className="mt-3 flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <i className="ri-footprint-line text-primary" />
            足迹 {checkins.length}
          </span>
          <span className="flex items-center gap-1">
            <i className="ri-lock-unlock-line text-primary" />
            已解锁 {done}
          </span>
          <span className="ml-auto flex items-center gap-1">
            <i className="ri-lock-line" />
            未解锁 {12 - done}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2.5">
        {STAMPS.map((s) => {
          const got = collected.includes(s.monthId);
          const month = MONTHS[s.monthId - 1];
          return (
            <button
              key={s.monthId}
              type="button"
              onClick={() => setOpenId(s.monthId)}
              className="flex flex-col items-center gap-1.5 rounded-[14px] border border-border bg-card px-1 py-2.5 shadow-card active:scale-[0.98]"
            >
              <span
                className="grid size-[46px] place-items-center rounded-full border"
                style={
                  got
                    ? {
                        background: `rgb(${MONTH_PALETTES[s.monthId - 1].primary} / 0.12)`,
                        borderColor: `rgb(${MONTH_PALETTES[s.monthId - 1].primary} / 0.45)`,
                      }
                    : undefined
                }
              >
                <span
                  className={`font-display text-[13px] font-semibold ${got ? "" : "text-muted-foreground/50"}`}
                  style={got ? { color: `rgb(${MONTH_PALETTES[s.monthId - 1].primary})` } : undefined}
                >
                  {s.name}
                </span>
              </span>
              <span className={`text-[9px] leading-none ${got ? "text-foreground/70" : "text-muted-foreground/60"}`}>{month.num}</span>
            </button>
          );
        })}
      </div>

      {/* 长卷解锁 */}
      <div className="mt-5 overflow-hidden rounded-card border border-border bg-card shadow-card">
        <div className="relative h-[112px] overflow-hidden">
          <img src={SPOTS[31].image} alt="京华十二序图" className="h-full w-full object-cover object-top" />
          <div className={`absolute inset-0 ${allDone ? "bg-foreground/25" : "bg-foreground/55 backdrop-blur-[1px]"}`} />
          <div className="absolute inset-0 flex flex-col justify-center px-4 text-white">
            <p className="text-[10px] tracking-[0.2em] text-white/75">成就</p>
            <p className="font-display mt-1 text-[17px] font-semibold">《京华十二序图》长卷</p>
            <p className="mt-1 text-[10px] text-white/80">{allDone ? "已解锁，可保存与打印电子版本" : `再收集 ${12 - done} 枚印章即可开启`}</p>
          </div>
          {!allDone ? (
            <span className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-foreground/40 backdrop-blur">
              <i className="ri-lock-line text-[13px] text-white" />
            </span>
          ) : null}
        </div>
        <div className="p-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                allDone ? showToast("长卷已生成，可长按保存电子版本") : showToast("继续收集，长卷尚未解锁")
              }
              className={`flex h-9 flex-1 items-center justify-center gap-1 rounded-full text-[11px] ${
                allDone ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground"
              }`}
            >
              <i className="ri-download-2-line" />
              {allDone ? "保存长卷" : "未解锁"}
            </button>
            <Link
              to="/explore"
              className="flex h-9 flex-1 items-center justify-center gap-1 rounded-full border border-border text-[11px] text-foreground"
            >
              <i className="ri-compass-3-line" />
              去寻访点位
            </Link>
          </div>
        </div>
      </div>

      <p className="mt-4 px-1 pb-4 text-[10px] leading-relaxed text-muted-foreground">
        印章解锁需同时满足：点位定位范围内、打卡时间窗内、完成 AR 识别或文字任务。定位仅用于校验，不做其他用途。
      </p>

      <Sheet open={openId !== null} onClose={() => setOpenId(null)} title={active ? `${active.name} · 时令印章` : ""}>
        {active ? (
          <div className="flex flex-col items-center pb-1">
            <div className="relative mt-1 grid size-24 place-items-center">
              <div className="halo-pulse absolute inset-0 rounded-full bg-primary/10" />
              <div className="grid size-20 place-items-center rounded-full border border-primary/40 bg-primary/10">
                <span className="font-display text-[18px] font-semibold text-primary">{active.name}</span>
              </div>
            </div>
            <p className="font-display mt-3 text-[14px] font-semibold text-foreground">{active.motif}</p>
            <p className="mt-1.5 text-center text-[11px] leading-relaxed text-muted-foreground">{active.desc}</p>
            <div className="mt-3 flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-[10px] text-muted-foreground">
              <i className={collected.includes(active.monthId) ? "ri-checkbox-circle-fill text-primary" : "ri-lock-line"} />
              {collected.includes(active.monthId) ? "已收集" : "未解锁 · 到点位完成 AR 打卡"}
            </div>
            {collected.includes(active.monthId) ? (
              <button
                type="button"
                onClick={() => showToast("印章图片已生成，可长按保存")}
                className="mt-4 flex h-9 w-full items-center justify-center gap-1 rounded-full bg-primary text-[11px] text-primary-foreground"
              >
                <i className="ri-share-forward-line" />
                单独分享这枚印章
              </button>
            ) : (
              <Link
                to={`/month/${active.monthId}`}
                onClick={() => setOpenId(null)}
                className="mt-4 flex h-9 w-full items-center justify-center gap-1 rounded-full bg-primary text-[11px] text-primary-foreground"
              >
                <i className="ri-map-pin-line" />
                去{monthOf(active.monthId)}寻访点位
              </Link>
            )}
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}

function monthOf(id: number) {
  return MONTHS[id - 1].num + MONTHS[id - 1].name;
}