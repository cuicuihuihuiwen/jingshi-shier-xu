import { useEffect, useRef, useState } from "react";
import { useApp } from "@/app/store";

const STEP_TEXTS = ["唤醒时序罗盘", "校准十二月序", "渐入京华"];

/**
 * 开机动画：满屏朱墙红里浮现一轮日晷，外圈十二道刻度、晷针转动、中心快门带呼吸光晕。
 * 进度条 2.2 秒走满，2.5 秒整体放大淡出，3 秒落进首页；轻触任意处提前跳过。
 */
export default function SplashScreen() {
  const { splashKey } = useApp();
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const timers = useRef<number[]>([]);

  const skip = () => {
    if (leaving) return;
    setLeaving(true);
    timers.current.push(window.setTimeout(() => setGone(true), 520));
  };

  useEffect(() => {
    setStep(0);
    setLeaving(false);
    setGone(false);
    timers.current = [];
    timers.current.push(window.setTimeout(() => setStep(1), 850));
    timers.current.push(window.setTimeout(() => setStep(2), 1750));
    timers.current.push(window.setTimeout(() => setLeaving(true), 2500));
    timers.current.push(window.setTimeout(() => setGone(true), 3020));
    return () => timers.current.forEach((id) => window.clearTimeout(id));
  }, [splashKey]);

  if (gone) return null;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="跳过开机动画"
      onClick={skip}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") skip();
      }}
      className={`splash-screen ${leaving ? "splash-screen--out" : ""}`}
    >
      <div className="splash-glow" aria-hidden />

      <img
        src="brand-icon.png"
        alt="京时·十二序 应用图标"
        className="splash-logo"
      />

      <div className="splash-dial" aria-hidden>
        <div className="splash-ticks">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="splash-tick" style={{ transform: `rotate(${i * 30}deg)` }} />
          ))}
        </div>
        <div className="splash-needle" />
        <div className="splash-core">
          <span className="splash-core-halo" />
        </div>
      </div>

      <p className="splash-eyebrow">首都时令文化数字文旅</p>
      <h1 className="splash-title">京时·十二序</h1>
      <p className="splash-sub">循十二时序，赴京城之约</p>

      <div className="splash-bar">
        <span />
      </div>
      <p key={step} className="splash-step">
        {STEP_TEXTS[step]}
      </p>
    </div>
  );
}