import { useEffect, useRef, useState } from "react";
import { MONTHS } from "@/mocks/months";
import { MONTH_PALETTES } from "@/app/theme";
import { SPOTS } from "@/mocks/spots";
import { useApp } from "@/app/store";

const STEP = 30;
// 轮盘按 296 的设计尺寸绘制，再整体缩放适配横屏舞台
const BASE = 296;
const LABEL_R = 114;

// 中空遮罩：只掏空正中一个圆洞（纯透明透出景色），其余是一整块实心盘面
const RING_MASK =
  "radial-gradient(circle at 50% 50%, transparent 0 55.4%, rgba(0,0,0,0.82) 56.1%, #000 56.8% 100%)";

export default function MonthWheel() {
  const { monthIndex, setMonthIndex, month } = useApp();
  const [rot, setRot] = useState(-(monthIndex * STEP + STEP / 2));
  const [box, setBox] = useState(BASE);
  const drag = useRef({ active: false, startAngle: 0, startRot: 0, moved: false });
  const wheelRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const sync = () => setBox(el.clientWidth || BASE);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!drag.current.active) setRot(-(monthIndex * STEP + STEP / 2));
  }, [monthIndex]);

  const pointerAngle = (x: number, y: number) => {
    const el = wheelRef.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return (Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) * 180) / Math.PI;
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { active: true, startAngle: pointerAngle(e.clientX, e.clientY), startRot: rot, moved: false };
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    let delta = pointerAngle(e.clientX, e.clientY) - drag.current.startAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (Math.abs(delta) > 6) drag.current.moved = true;
    const next = drag.current.startRot + delta;
    setRot(Math.round((next + STEP / 2) / STEP) * STEP - STEP / 2);
  };

  const commit = () => {
    if (!drag.current.active) return;
    const moved = drag.current.moved;
    drag.current.active = false;
    if (!moved) return;
    const idx = ((-Math.round((rot + STEP / 2) / STEP) % 12) + 12) % 12;
    setMonthIndex(idx);
    setRot(-(idx * STEP + STEP / 2));
  };

  // 实心扇区：十二格首尾相接，连成完整盘面，扇区之间不留缝
  const stops = MONTHS.map((_, i) => {
    const rgb = MONTH_PALETTES[i].primary;
    return `rgb(${rgb}) ${i * STEP}deg ${(i + 1) * STEP}deg`;
  }).join(", ");

  const cover = SPOTS.find((s) => s.monthId === month.id);
  const motto = month.mood.split("，")[0];
  // 整体缩到设计尺寸的 0.9 倍，外圈留出一点呼吸空间
  const scale = (Math.max(box, 120) / BASE) * 0.9;

  return (
    <div ref={boxRef} className="relative mx-auto aspect-square w-full">
      <div
        className="absolute left-1/2 top-1/2"
        style={{ width: BASE, height: BASE, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {/* 指针：顶上的一枚小菱形，压在色环外缘 */}
        <div className="pointer-events-none absolute left-1/2 top-[-9px] z-20 -translate-x-1/2">
          <div
            className="size-[13px] rotate-45 rounded-[2px] bg-primary shadow-[0_2px_8px_rgba(0,0,0,0.45)] ring-2 ring-white/85"
            aria-hidden
          />
        </div>

        <div
          ref={wheelRef}
          role="slider"
          aria-label="十二时序轮盘"
          aria-valuemin={1}
          aria-valuemax={12}
          aria-valuenow={month.id}
          tabIndex={0}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={commit}
          onPointerCancel={commit}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setMonthIndex((monthIndex + 11) % 12);
            if (e.key === "ArrowRight") setMonthIndex((monthIndex + 1) % 12);
          }}
          className="absolute inset-0 touch-none select-none outline-none"
        >
          {/* 实心色环（中空） */}
          <div
            className="absolute inset-0 rounded-full transition-transform duration-300 ease-out"
            style={{
              background: `conic-gradient(from 0deg, ${stops})`,
              transform: `rotate(${rot}deg)`,
              WebkitMaskImage: RING_MASK,
              maskImage: RING_MASK,
              filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.22))",
            }}
          />

          {/* 环的内外两道细光边，让实色块像一枚嵌进景色的玻璃盘 */}
          <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-white/40" />
          <div className="pointer-events-none absolute inset-[80px] rounded-full ring-1 ring-white/30" />

          {/* 月份标签：贴在各自扇区上，白字双行 */}
          {MONTHS.map((m, i) => {
            const angle = rot + i * STEP + STEP / 2;
            const active = i === monthIndex;
            return (
              <div
                key={m.id}
                className="absolute left-1/2 top-1/2"
                style={{
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${LABEL_R}px) rotate(${-angle}deg)`,
                }}
              >
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    if (drag.current.moved) return;
                    setMonthIndex(i);
                  }}
                  className={`flex flex-col items-center rounded-[9px] px-[7px] py-[3px] leading-none transition-all duration-200 ${
                    active
                      ? "scale-[1.06] shadow-[0_4px_14px_rgba(0,0,0,0.32)] ring-[1.5px] ring-white"
                      : "bg-black/22 ring-1 ring-white/35 backdrop-blur-[1px]"
                  }`}
                  style={
                    active
                      ? { background: `rgb(${MONTH_PALETTES[i].deep})`, color: "#fff" }
                      : { color: "rgba(255,255,255,0.95)" }
                  }
                  aria-label={`${m.id} ${m.name}`}
                >
                  <span className={`text-[10.5px] ${active ? "font-semibold" : "font-medium"}`}>{m.id}月</span>
                  <span className="mt-[2px] text-[8.5px] opacity-85">{m.name}</span>
                </button>
              </div>
            );
          })}

          {/* 环心：彻底中空，直接透出当月景色，只压文字 */}
          <div className="pointer-events-none absolute inset-[67px] flex flex-col items-center justify-center rounded-full text-center">
            <span className="text-[9.5px] tracking-[0.3em] text-white/85 drop-shadow-[0_1px_5px_rgba(0,0,0,0.6)]">
              {month.num}
            </span>
            <span className="font-display mt-1 text-[29px] font-semibold leading-none text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.62)]">
              {month.name}
            </span>
            <span className="mt-2 max-w-[126px] truncate text-[9px] tracking-wide text-white/85 drop-shadow-[0_1px_5px_rgba(0,0,0,0.6)]">
              {motto}
            </span>
            <span
              className="mt-2.5 inline-flex max-w-[140px] items-center gap-1 rounded-full border border-white/55 px-2.5 py-[3px] text-[9.5px] text-white shadow-[0_2px_10px_rgba(0,0,0,0.3)] backdrop-blur-[1px]"
              style={{ background: `rgb(${MONTH_PALETTES[monthIndex].deep} / 0.72)` }}
            >
              <i className="ri-map-pin-line text-[10px] leading-none" />
              <span className="truncate">{cover?.name ?? "当月景致"}</span>
            </span>
            <span className="mt-2 inline-flex items-center gap-1 text-[8.5px] tracking-[0.18em] text-white/65 drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]">
              <i className="ri-drag-move-2-line leading-none" />
              拖动换月
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}