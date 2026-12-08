import { Link, useNavigate, useParams } from "react-router-dom";
import { SectionTitle, Tag } from "@/components/base/ui";
import { useApp } from "@/app/store";
import { SPOTS } from "@/mocks/spots";
import { MONTHS } from "@/mocks/months";

const SHOOT_ROWS = [
  { key: "seat", label: "推荐机位", icon: "ri-focus-3-line" },
  { key: "light", label: "光影时段", icon: "ri-sun-line" },
  { key: "frame", label: "构图思路", icon: "ri-crop-line" },
  { key: "wear", label: "适配穿搭", icon: "ri-shirt-line" },
  { key: "avoid", label: "避人流", icon: "ri-walk-line" },
] as const;

export default function SpotPage() {
  const { spotId } = useParams();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite, addCheckin } = useApp();
  const spot = SPOTS.find((s) => s.id === spotId);

  if (!spot) {
    return (
      <div className="px-4 pt-8 text-center">
        <p className="text-sm text-muted-foreground">没有找到这处点位</p>
        <Link to="/" className="mt-3 inline-block text-xs text-primary">
          回到首页
        </Link>
      </div>
    );
  }

  const month = MONTHS[spot.monthId - 1];
  const fav = isFavorite(spot.id);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`北京 ${spot.name}`)}`;

  return (
    <div className="-mt-14 pb-[124px]">
      <div className="relative h-[248px] overflow-hidden">
        <img src={spot.image} alt={spot.name} className="h-full w-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-foreground/35" />
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="absolute left-3 top-[68px] flex items-center gap-0.5 rounded-full bg-foreground/45 px-2.5 py-1 text-[11px] text-background backdrop-blur"
        >
          <i className="ri-arrow-left-s-line" />
          返回
        </button>
        <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-card/90 px-2 py-[3px] text-[10px] text-foreground">
              {month.num} {month.name}
            </span>
            {spot.tags.map((t) => (
              <span key={t} className="rounded-full bg-foreground/40 px-2 py-[3px] text-[10px] text-background backdrop-blur">
                {t}
              </span>
            ))}
          </div>
          <h1 className="font-display mt-2 text-[24px] font-semibold leading-tight text-white">{spot.name}</h1>
          <div className="mt-1.5 flex items-center gap-3 text-[10px] text-white/85">
            <span className="flex items-center gap-1">
              <i className="ri-map-pin-2-line" />
              {spot.area} · {spot.category}
            </span>
            <span className="flex items-center gap-1">
              <i className="ri-time-line" />
              {spot.bestTime}
            </span>
            <span className="flex items-center gap-1">
              <i className="ri-user-line" />
              人流 {spot.crowd}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 pt-5">
        <section className="rounded-card border border-border bg-card p-4 shadow-card">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-[3px] rounded-full bg-primary" aria-hidden />
            <h2 className="font-display text-[15px] font-semibold text-foreground">古都叙记</h2>
          </div>
          <p className="mt-2.5 text-[12px] leading-relaxed text-foreground/80">{spot.intro}</p>
        </section>

        <section className="mt-6">
          <SectionTitle title="出片札记" sub="机位 · 光影 · 构图 · 穿搭 · 避人流" />
          <div className="overflow-hidden rounded-card border border-border bg-card shadow-card">
            {SHOOT_ROWS.map((row, i) => (
              <div
                key={row.key}
                className={`flex items-start gap-3 px-4 py-3 ${i === SHOOT_ROWS.length - 1 ? "" : "border-b border-border/70"}`}
              >
                <span className="mt-[1px] grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-[13px] text-primary">
                  <i className={row.icon} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] text-muted-foreground">{row.label}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-foreground/85">{spot.shoot[row.key]}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionTitle title="出行指南" sub="门票、预约、交通与开放时间" />
          <div className="overflow-hidden rounded-card border border-border bg-card shadow-card">
            {[
              { label: "门票", value: spot.travel.ticket, icon: "ri-coupon-3-line" },
              { label: "开放时间", value: spot.travel.open, icon: "ri-calendar-check-line" },
              { label: "交通", value: spot.travel.metro, icon: "ri-subway-line" },
              { label: "预约", value: spot.travel.booking, icon: "ri-smartphone-line" },
            ].map((row, i) => (
              <div key={row.label} className={`flex items-start gap-3 px-4 py-3 ${i === 3 ? "" : "border-b border-border/70"}`}>
                <span className="mt-[1px] grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[13px] text-primary">
                  <i className={row.icon} />
                </span>
                <div>
                  <p className="text-[10px] text-muted-foreground">{row.label}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-foreground/85">{row.value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionTitle title="同月可顺路" sub={`${month.num}${month.name}的其他点位`} />
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {SPOTS.filter((s) => s.monthId === spot.monthId && s.id !== spot.id).map((s) => (
              <Link
                key={s.id}
                to={`/spot/${s.id}`}
                className="w-[132px] shrink-0 overflow-hidden rounded-card border border-border bg-card shadow-card"
              >
                <img src={s.image} alt={s.name} className="h-[86px] w-full object-cover object-top" />
                <p className="px-2 py-2 text-[11px] leading-snug text-foreground/85">{s.name}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 底部固定操作栏，浮在底部导航之上 */}
      <div className="fixed inset-x-0 bottom-[62px] z-40 border-t border-border bg-card/95 px-3 py-2 backdrop-blur">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(spot.id)}
            className={`flex w-[54px] shrink-0 flex-col items-center gap-0.5 py-1 text-[10px] ${fav ? "text-primary" : "text-muted-foreground"}`}
          >
            <i className={`${fav ? "ri-bookmark-fill" : "ri-bookmark-line"} text-[17px]`} />
            收藏
          </button>
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-[54px] shrink-0 flex-col items-center gap-0.5 py-1 text-[10px] text-muted-foreground"
          >
            <i className="ri-navigation-line text-[17px]" />
            导航
          </a>
          <Link
            to={`/studio?spot=${spot.id}`}
            className="flex h-10 flex-1 items-center justify-center gap-1 rounded-full border border-primary/40 bg-primary/[0.07] text-[12px] font-medium text-primary"
          >
            <i className="ri-magic-line" />
            去创作
          </Link>
          <Link
            to={`/ar/${spot.id}`}
            onClick={() => addCheckin(spot.id)}
            className="flex h-10 flex-1 items-center justify-center gap-1 rounded-full bg-primary text-[12px] font-medium text-primary-foreground"
          >
            <i className="ri-scan-2-line" />
            AR 打卡
          </Link>
        </div>
      </div>
    </div>
  );
}