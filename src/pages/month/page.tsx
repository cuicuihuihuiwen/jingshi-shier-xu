import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import SpotCard from "@/components/feature/SpotCard";
import { SectionTitle, Tag } from "@/components/base/ui";
import { useApp } from "@/app/store";
import { MONTHS } from "@/mocks/months";
import { SPOTS } from "@/mocks/spots";
import { ACTIVITIES } from "@/mocks/activities";

export default function MonthPage() {
  const { monthId } = useParams();
  const { setMonthIndex, monthIndex } = useApp();
  const parsed = Number(monthId);
  const id = Number.isFinite(parsed) && parsed >= 1 && parsed <= 12 ? parsed : 1;
  const month = MONTHS[id - 1];
  const spots = SPOTS.filter((s) => s.monthId === id);
  const activities = ACTIVITIES.filter((a) => a.monthId === id);
  const prev = MONTHS[(id + 10) % 12];
  const next = MONTHS[id % 12];

  useEffect(() => {
    if (monthIndex !== id - 1) setMonthIndex(id - 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div className="-mt-14">
      <div className="relative h-[268px] overflow-hidden">
        <img
          key={spots[0]?.image}
          src={spots[0]?.image}
          alt={`${month.num}${month.name}篇章主图`}
          className="soft-in h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/25 to-foreground/45" />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-5">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-card/90 px-2 py-[3px] text-[10px] text-foreground">{month.num}</span>
            <span className="text-[10px] tracking-[0.24em] text-white/85">{month.tone}</span>
          </div>
          <h1 className="font-display mt-2 text-[28px] font-semibold leading-none text-white">{month.name}</h1>
          <p className="font-display mt-2 text-[12px] leading-relaxed text-white/90">{month.mood}</p>
        </div>
      </div>

      <div className="px-4 pt-5">
        <section className="rounded-card border border-border bg-card p-4 shadow-card">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-[3px] rounded-full bg-primary" aria-hidden />
            <h2 className="font-display text-[15px] font-semibold text-foreground">当月序语</h2>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">{month.intro}</p>
        </section>

        <section className="mt-6">
          <SectionTitle title="时令打卡点位" sub={`${month.num}共 ${spots.length} 处，含出片札记`} />
          <div className="flex flex-col gap-3">
            {spots.map((s) => (
              <SpotCard key={s.id} spot={s} variant="wide" />
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionTitle title="当月限定活动" sub="需预约的活动请提前一天安排" />
          <div className="flex flex-col gap-2.5">
            {activities.map((a) => (
              <div key={a.id} className="rounded-card border border-border bg-card p-3.5 shadow-card">
                <div className="flex items-center gap-2">
                  <Tag>{a.type}</Tag>
                  <span className="ml-auto text-[10px] text-muted-foreground">{a.date}</span>
                </div>
                <h3 className="font-display mt-2 text-[14px] font-semibold leading-snug text-foreground">{a.title}</h3>
                <p className="mt-1.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                  <i className="ri-map-pin-2-line text-primary" />
                  {a.place}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground/80">
                  <i className="ri-information-line" />
                  {a.note}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionTitle title="当月贴士" sub="天气、穿搭与避坑提醒" />
          <ul className="flex flex-col gap-2.5 rounded-card border border-primary/20 bg-primary/[0.06] p-4">
            {month.tips.map((t, i) => (
              <li key={t} className="flex items-start gap-2 text-[11px] leading-relaxed text-foreground/80">
                <span className="mt-[1px] grid size-4 shrink-0 place-items-center rounded-full bg-primary/15 text-[9px] text-primary">{i + 1}</span>
                {t}
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-7 grid grid-cols-2 gap-3 pb-6">
          <Link
            to={`/month/${prev.id}`}
            className="rounded-card border border-border bg-card px-3 py-3 text-center shadow-card active:scale-[0.99]"
          >
            <span className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground">
              <i className="ri-arrow-left-s-line" />
              上一章
            </span>
            <span className="font-display mt-1 block text-[13px] font-semibold text-foreground">
              {prev.num} {prev.name}
            </span>
          </Link>
          <Link
            to={`/month/${next.id}`}
            className="rounded-card bg-primary px-3 py-3 text-center shadow-card active:scale-[0.99]"
          >
            <span className="flex items-center justify-center gap-1 text-[10px] text-primary-foreground/80">
              下一章
              <i className="ri-arrow-right-s-line" />
            </span>
            <span className="font-display mt-1 block text-[13px] font-semibold text-primary-foreground">
              {next.num} {next.name}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}