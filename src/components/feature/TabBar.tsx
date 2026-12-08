import { Link, useLocation } from "react-router-dom";

const TABS = [
  { to: "/", label: "首页", icon: "ri-home-5-line", activeIcon: "ri-home-5-fill" },
  { to: "/stamps", label: "集章馆", icon: "ri-medal-line", activeIcon: "ri-medal-fill" },
  { to: "/studio", label: "AI 拍照", icon: "ri-camera-lens-line", activeIcon: "ri-camera-lens-fill" },
  { to: "/explore", label: "探索", icon: "ri-compass-3-line", activeIcon: "ri-compass-3-fill" },
  { to: "/mine", label: "我的", icon: "ri-user-3-line", activeIcon: "ri-user-3-fill" },
];

export default function TabBar() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 backdrop-blur-xl">
      <div className="grid w-full grid-cols-5 pb-[max(4px,env(safe-area-inset-bottom))] pt-1.5">
        {TABS.map((tab) => {
          const active = tab.to === "/" ? pathname === "/" : pathname.startsWith(tab.to);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? "page" : undefined}
              className="flex flex-col items-center gap-1 py-1"
            >
              <span
                className={`grid size-7 place-items-center rounded-full transition-colors ${
                  active ? "bg-primary/10 text-primary" : "text-muted-foreground"
                }`}
              >
                <i className={`${active ? tab.activeIcon : tab.icon} text-[17px] leading-none`} />
              </span>
              <span className={`text-[10px] leading-none ${active ? "font-medium text-primary" : "text-muted-foreground"}`}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}