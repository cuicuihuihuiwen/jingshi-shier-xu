import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Empty, Tag } from "@/components/base/ui";
import { useApp } from "@/app/store";
import { SPOTS } from "@/mocks/spots";
import { ACTIVITIES } from "@/mocks/activities";
import { MONTHS } from "@/mocks/months";

const HOT = ["银杏", "角楼", "中轴线", "荷风", "胡同", "云淡"];

export default function SearchPage() {
  const navigate = useNavigate();
  const { month } = useApp();
  const [q, setQ] = useState("");
  const key = q.trim();

  const spotHits = key
    ? SPOTS.filter((s) =>
        [s.name, s.intro, s.area, s.category, s.bestTime, MONTHS[s.monthId - 1].name].some((v) => v.includes(key)),
      )
    : [];
  const actHits = key ? ACTIVITIES.filter((a) => [a.title, a.place, a.type, a.note].some((v) => v.includes(key))) : [];
  const suggestSpots = SPOTS.filter((s) => s.monthId === month.id).slice(0, 3);

  return (
    <div className="min-h-full bg-background">
      <div className="sticky top-0 z-40 border-b border-border/70 bg-background/95 px-3 py-2 backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-full border border-border bg-card px-3">
            <i className="ri-search-line text-[13px] text-primary" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="景点、机位、活动关键词"
              className="h-full min-w-0 flex-1 border-none bg-transparent p-0 text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {q ? (
              <button type="button" aria-label="清空" onClick={() => setQ("")} className="text-muted-foreground">
                <i className="ri-close-circle-fill text-[14px]" />
              </button>
            ) : null}
          </div>
          <button type="button" onClick={() => navigate(-1)} className="shrink-0 px-1 text-[12px] text-foreground/70">
            取消
          </button>
        </div>
      </div>

      <div className="px-4 pt-4">
        {!key ? (
          <>
            <p className="text-[10px] text-muted-foreground">常搜关键词</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {HOT.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setQ(h)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-[11px] text-foreground/75"
                >
                  {h}
                </button>
              ))}
            </div>

            <p className="mt-5 text-[10px] text-muted-foreground">
              当月推荐 · {month.num}
              {month.name}
            </p>
            <div className="mt-2 flex flex-col gap-2.5">
              {suggestSpots.map((s) => (
                <Link key={s.id} to={`/spot/${s.id}`} className="flex items-center gap-3 rounded-card border border-border bg-card p-2.5 shadow-card">
                  <img src={s.image} alt={s.name} className="size-[52px] rounded-[10px] object-cover object-top" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[13px] font-semibold text-foreground">{s.name}</p>
                    <p className="mt-1 truncate text-[10px] text-muted-foreground">
                      {s.area} · {s.bestTime}
                    </p>
                  </div>
                  <i className="ri-arrow-right-s-line text-muted-foreground/60" />
                </Link>
              ))}
            </div>
          </>
        ) : spotHits.length + actHits.length === 0 ? (
          <div className="pt-6">
            <Empty text={`没有找到与「${key}」相关的内容`} />
          </div>
        ) : (
          <>
            {spotHits.length ? (
              <>
                <p className="text-[10px] text-muted-foreground">点位 · {spotHits.length} 处</p>
                <div className="mt-2 flex flex-col gap-2.5">
                  {spotHits.map((s) => (
                    <Link key={s.id} to={`/spot/${s.id}`} className="flex items-center gap-3 rounded-card border border-border bg-card p-2.5 shadow-card">
                      <img src={s.image} alt={s.name} className="size-[52px] rounded-[10px] object-cover object-top" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[13px] font-semibold text-foreground">{s.name}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <Tag>{MONTHS[s.monthId - 1].num}</Tag>
                          <span className="truncate text-[10px] text-muted-foreground">{s.category} · {s.area}</span>
                        </div>
                      </div>
                      <i className="ri-arrow-right-s-line text-muted-foreground/60" />
                    </Link>
                  ))}
                </div>
              </>
            ) : null}

            {actHits.length ? (
              <>
                <p className="mt-5 text-[10px] text-muted-foreground">活动 · {actHits.length} 个</p>
                <div className="mt-2 flex flex-col gap-2.5">
                  {actHits.map((a) => (
                    <Link key={a.id} to={`/month/${a.monthId}`} className="rounded-card border border-border bg-card p-3 shadow-card">
                      <div className="flex items-center gap-2">
                        <Tag>{a.type}</Tag>
                        <span className="ml-auto text-[10px] text-muted-foreground">{a.date}</span>
                      </div>
                      <p className="mt-1.5 text-[12px] font-medium text-foreground">{a.title}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{a.place}</p>
                    </Link>
                  ))}
                </div>
              </>
            ) : null}
          </>
        )}
        <div className="pb-8" />
      </div>
    </div>
  );
}