import { Link } from "react-router-dom";
import { Tag } from "@/components/base/ui";

export type Spot = {
  id: string;
  monthId: number;
  name: string;
  area: string;
  category: string;
  tags: string[];
  image: string;
  bestTime: string;
  crowd: string;
  intro: string;
};

export default function SpotCard({ spot, variant = "row" }: { spot: Spot; variant?: "row" | "wide" }) {
  if (variant === "wide") {
    return (
      <Link
        to={`/spot/${spot.id}`}
        className="group block overflow-hidden rounded-card border border-border bg-card shadow-card transition active:scale-[0.99]"
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          <img src={spot.image} alt={spot.name} className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-foreground/60 to-transparent" />
          <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
            {spot.tags.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full bg-background/90 px-2 py-[3px] text-[10px] text-foreground">
                {t}
              </span>
            ))}
          </div>
          <span className="absolute right-2.5 top-2.5 rounded-full bg-foreground/50 px-2 py-[3px] text-[10px] text-background backdrop-blur">
            人流 {spot.crowd}
          </span>
        </div>
        <div className="px-3.5 pb-3 pt-2.5">
          <h3 className="font-display text-[15px] font-semibold text-foreground">{spot.name}</h3>
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">{spot.intro}</p>
          <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <i className="ri-time-line text-primary" />
            <span className="truncate">{spot.bestTime}</span>
            <span className="ml-auto flex items-center gap-0.5 text-primary">
              出片札记
              <i className="ri-arrow-right-s-line" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/spot/${spot.id}`}
      className="flex items-center gap-3 rounded-card border border-border bg-card p-2.5 shadow-card transition active:scale-[0.99]"
    >
      <div className="relative size-[76px] shrink-0 overflow-hidden rounded-[12px] bg-muted">
        <img src={spot.image} alt={spot.name} className="h-full w-full object-cover object-top" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-display text-[14px] font-semibold text-foreground">{spot.name}</h3>
        <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
          {spot.area} · {spot.category}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          {spot.tags.slice(0, 2).map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
          <span className="ml-0.5 flex items-center gap-0.5 text-[10px] text-muted-foreground">
            <i className="ri-time-line" />
            {spot.bestTime}
          </span>
        </div>
      </div>
      <i className="ri-arrow-right-s-line shrink-0 text-lg text-muted-foreground/60" />
    </Link>
  );
}