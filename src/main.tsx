import { StrictMode } from 'react'
import './i18n'
import 'remixicon/fonts/remixicon.css'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { installKioskStage, isKiosk } from './app/kiosk'

// 离线看板（Chrome 扩展 / file:// 打开 / ?kiosk）：按 2752×688 等比放大整站
if (isKiosk()) installKioskStage()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
