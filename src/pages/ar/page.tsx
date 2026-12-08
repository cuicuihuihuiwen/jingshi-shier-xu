import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp } from "@/app/store";
import { SPOTS } from "@/mocks/spots";
import { MONTHS } from "@/mocks/months";
import { STAMPS } from "@/mocks/activities";

export default function ArPage() {
  const { spotId } = useParams();
  const navigate = useNavigate();
  const { unlockMonth, addCheckin, showToast } = useApp();
  const spot = SPOTS.find((s) => s.id === spotId);
  const [stage, setStage] = useState<"idle" | "scanning" | "done">("idle");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  if (!spot) {
    return (
      <div className="grid min-h-screen place-items-center bg-foreground px-6 text-center text-background">
        <div>
          <p className="text-sm">没有找到该点位的识别包</p>
          <Link to="/" className="mt-3 inline-block text-xs text-white/70 underline">
            回到首页
          </Link>
        </div>
      </div>
    );
  }

  const month = MONTHS[spot.monthId - 1];
  const stamp = STAMPS.find((s) => s.monthId === spot.monthId);

  const start = () => {
    setStage("scanning");
    timer.current = window.setTimeout(() => {
      setStage("done");
      unlockMonth(spot.monthId);
      addCheckin(spot.id);
      showToast(`识别成功，解锁「${month.name}」印章`);
    }, 2100);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-foreground">
      <img src={spot.image} alt={spot.name} className="absolute inset-0 h-full w-full object-cover opacity-45" />
      <div className="absolute inset-0 bg-gradient-to-b from-foreground/80 via-foreground/60 to-foreground/90" />

      <div className="relative flex min-h-screen flex-col px-4 pb-6 pt-4 text-background">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-0.5 rounded-full bg-white/12 px-2.5 py-1 text-[11px] backdrop-blur"
          >
            <i className="ri-arrow-left-s-line" />
            返回
          </button>
          <span className="flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[10px] backdrop-blur">
            <i className="ri-scan-2-line" />
            AR 古建识读
          </span>
        </div>

        <div className="mt-5 text-center">
          <p className="text-[10px] tracking-[0.28em] text-white/70">
            {month.num} · {month.name}
          </p>
          <h1 className="font-display mt-1 text-[19px] font-semibold">{spot.name}</h1>
          <p className="mt-1 text-[11px] text-white/70">将取景框对准标志性古建，识别后可查看历史信息</p>
        </div>

        {/* 取景框 */}
        <div className="relative mx-auto mt-6 aspect-[3/4] w-full max-w-[300px] overflow-hidden rounded-[20px] border border-white/20 bg-white/5">
          <img src={spot.image} alt="" className="h-full w-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-foreground/25" />

          {/* 四角 */}
          {[
            "left-3 top-3 border-l-2 border-t-2 rounded-tl-md",
            "right-3 top-3 border-r-2 border-t-2 rounded-tr-md",
            "left-3 bottom-3 border-b-2 border-l-2 rounded-bl-md",
            "right-3 bottom-3 border-b-2 border-r-2 rounded-br-md",
          ].map((cls) => (
            <span key={cls} className={`absolute size-7 border-white/80 ${cls}`} aria-hidden />
          ))}

          {stage === "scanning" ? (
            <div className="scan-line absolute inset-x-4 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_14px_rgba(255,255,255,.9)]" />
          ) : null}

          {/* 叠加信息 */}
          <div className="absolute inset-x-3 bottom-3 rounded-[14px] bg-foreground/55 p-3 backdrop-blur">
            <p className="text-[10px] text-white/60">识别信息</p>
            <p className="mt-1 text-[12px] leading-snug text-white/90">
              {stage === "done" ? `${spot.name} · ${spot.area}` : stage === "scanning" ? "正在比对预置识别素材包…" : "尚未开始识别"}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-white/60">
              <i className="ri-database-2-line" />
              轻量化识别包 · 本地比对
            </div>
          </div>
        </div>

        <div className="mt-auto">
          {stage === "done" ? (
            <div className="float-in rounded-[22px] bg-card p-4 text-foreground shadow-lift">
              <div className="flex items-center gap-3">
                <div className="halo-pulse grid size-14 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/10">
                  <span className="font-display text-[15px] font-semibold text-primary">{stamp?.name}</span>
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[14px] font-semibold">已解锁「{stamp?.name}」印章</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">{stamp?.desc}</p>
                </div>
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <Link
                  to={`/studio?spot=${spot.id}&poster=1`}
                  className="flex h-9 items-center justify-center gap-1 rounded-full bg-primary text-[11px] text-primary-foreground"
                >
                  <i className="ri-image-2-line" />
                  生成海报
                </Link>
                <Link
                  to="/stamps"
                  className="flex h-9 items-center justify-center gap-1 rounded-full border border-border text-[11px] text-foreground"
                >
                  <i className="ri-medal-line" />
                  查看集章册
                </Link>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={start}
              disabled={stage === "scanning"}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-white text-[13px] font-medium text-foreground disabled:opacity-70"
            >
              <i className={stage === "scanning" ? "ri-loader-4-line animate-spin" : "ri-scan-2-line"} />
              {stage === "scanning" ? "识别中…" : "开始识别古建"}
            </button>
          )}
          <p className="mt-2.5 text-center text-[10px] leading-relaxed text-white/50">
            定位与拍摄时间会一并记录，用于校验印章解锁 · 仅供参考
          </p>
        </div>
      </div>
    </div>
  );
}