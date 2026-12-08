import { BrowserRouter, HashRouter } from "react-router-dom";
import { AppRoutes } from "./router";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import { AppProvider } from "./app/store";
import SplashScreen from "./components/feature/SplashScreen";

// 离线包（Chrome 扩展 / 本地文件）没有服务端重写，用 hash 路由；
// 部署在 www 上时仍用 BrowserRouter，保持原有干净的 URL。
const offline =
  typeof location !== "undefined" &&
  (location.protocol === "chrome-extension:" || location.protocol === "file:");

function App() {
  const Router = offline ? HashRouter : BrowserRouter;
  // 相对 base（./）不是合法的 basename，只有部署到子路径时才传
  const basePath =
    !offline && __BASE_PATH__ && __BASE_PATH__ !== "/" && __BASE_PATH__ !== "./"
      ? __BASE_PATH__.replace(/\/$/, "")
      : undefined;
  return (
    <I18nextProvider i18n={i18n}>
      <Router basename={basePath}>
        <AppProvider>
          <SplashScreen />
          <AppRoutes />
        </AppProvider>
      </Router>
    </I18nextProvider>
  );
}

export default App;
