import { Link, useLocation } from "react-router-dom";
import { useApp } from "@/app/store";

export default function AppHeader() {
  const { month } = useApp();
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="flex h-14 items-center gap-2.5 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <span className="font-display grid size-8 place-items-center rounded-[10px] bg-primary text-[13px] font-semibold text-primary-foreground">
            京
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight text-foreground">京时·十二序</span>
        </Link>
        <Link
          to="/search"
          className="ml-auto flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-[7px] text-[11px] text-muted-foreground"
        >
          <i className="ri-search-line text-[13px] text-primary" />
          <span className="truncate">搜索景点 · 机位 · 活动</span>
        </Link>
        {isHome ? (
          <span className="hidden shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
            <i className="ri-calendar-2-line" />
            {month.num}
          </span>
        ) : null}
      </div>
    </header>
  );
}