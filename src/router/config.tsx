import type { RouteObject } from "react-router-dom";
import AppShell from "@/components/feature/AppShell";
import HomePage from "@/pages/home/page";
import MonthPage from "@/pages/month/page";
import SpotPage from "@/pages/spot/page";
import ArPage from "@/pages/ar/page";
import StampsPage from "@/pages/stamps/page";
import StudioPage from "@/pages/studio/page";
import ExplorePage from "@/pages/explore/page";
import MinePage from "@/pages/mine/page";
import SearchPage from "@/pages/search/page";
import NotFound from "@/pages/NotFound";

// 《京时·十二序》应用路由：五个主功能在底部导航里，其余为二级页面。
const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "/month/:monthId", element: <MonthPage /> },
      { path: "/spot/:spotId", element: <SpotPage /> },
      { path: "/stamps", element: <StampsPage /> },
      { path: "/studio", element: <StudioPage /> },
      { path: "/explore", element: <ExplorePage /> },
      { path: "/mine", element: <MinePage /> },
      { path: "/search", element: <SearchPage /> },
    ],
  },
  { path: "/ar/:spotId", element: <ArPage /> },
  { path: "*", element: <NotFound /> },
];

export default routes;