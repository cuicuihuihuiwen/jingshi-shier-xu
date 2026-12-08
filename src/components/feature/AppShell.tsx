import { Outlet, useLocation } from "react-router-dom";
import AppHeader from "./AppHeader";
import TabBar from "./TabBar";
import { Toast } from "@/components/base/ui";
import { useApp } from "@/app/store";

// 首页自带横屏版式（左右两侧导航），不需要顶栏和底部导航；搜索页用自绘头部。
// 个人中心（/mine）进入后不允许任何跳转：顶栏与底部导航一律不出现。
const HIDE_HEADER = ["/search", "/", "/mine"];
const HIDE_TABBAR = ["/", "/mine"];

export default function AppShell() {
  const { toast } = useApp();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const hideHeader = HIDE_HEADER.includes(pathname);
  const hideTabBar = HIDE_TABBAR.includes(pathname);

  const mainPad = isHome
    ? "h-full"
    : hideHeader && hideTabBar
      ? "pb-6"
      : hideHeader
        ? "pb-[64px]"
        : "pb-[64px] pt-14";

  return (
    <div className="stage-frame">
      <div className="stage-canvas font-sans text-foreground">
        {hideHeader ? null : <AppHeader />}
        <main className="absolute inset-0 overflow-x-hidden overflow-y-auto">
          <div className={mainPad}>
            <Outlet />
          </div>
        </main>
        {hideTabBar ? null : <TabBar />}
        <Toast text={toast} />
      </div>
    </div>
  );
}