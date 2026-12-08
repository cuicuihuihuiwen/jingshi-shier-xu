import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SectionTitle, Sheet } from "@/components/base/ui";
import { useApp } from "@/app/store";
import { SPOTS } from "@/mocks/spots";
import { EXPERTS } from "@/mocks/community";
import PosterCard, { type MarkStyle } from "./components/PosterCard";

const MARKS: { id: MarkStyle; name: string; desc: string }[] = [
  { id: 0, name: "朱印落款", desc: "右下朱红方印，最像传统题跋" },
  { id: 1, name: "竖排题款", desc: "右侧竖排「京华十二序」，留白更雅" },
  { id: 2, name: "极简角标", desc: "一行小字角标，不抢画面" },
];

const SHOOT_LABELS: { key: "seat" | "light" | "frame" | "wear" | "avoid"; label: string; icon: string }[] = [
  { key: "seat", label: "机位", icon: "ri-focus-3-line" },
  { key: "light", label: "光线", icon: "ri-sun-line" },
  { key: "frame", label: "构图", icon: "ri-crop-line" },
  { key: "wear", label: "穿搭", icon: "ri-shirt-line" },
  { key: "avoid", label: "避坑", icon: "ri-walk-line" },
];

const LENS_BY_CATEGORY: Record<string, string> = {
  中轴线: "35mm 定焦 / 70mm 中焦",
  文博古建: "24-70mm 变焦",
  城市公园: "70-200mm 长焦",
  胡同街巷: "28mm 广角 / 50mm 定焦",
};

const WEATHER_BY_MONTH = [
  "雪后初晴，光最干净",
  "多云转晴，红纸不反光",
  "晴天薄云，花瓣更柔",
  "有风，水面波光好看",
  "晴到少云，槐花香",
  "阴天最佳，光比小",
  "早晚有光，午后避晒",
  "晴朗少云，等晚霞",
  "空气质量好时最通透",
  "晴，侧光上山",
  "晴到薄阴，叶色正",
  "雪后或极冷晴天",
];

export default function StudioPage() {
  const [params] = useSearchParams();
  const { month, showToast } = useApp();
  const monthSpots = SPOTS.filter((s) => s.monthId === month.id);
  const [spotId, setSpotId] = useState(params.get("spot") || monthSpots[0].id);
  const spot = monthSpots.find((s) => s.id === spotId) ?? monthSpots[0];

  const [tab, setTab] = useState<"shoot" | "poster">(params.get("poster") ? "poster" : "shoot");
  const [grid, setGrid] = useState(true);
  const [myPhoto, setMyPhoto] = useState<string | null>(null);
  const [markStyle, setMarkStyle] = useState<MarkStyle>(0);
  const [showMark, setShowMark] = useState(true);
  const [expertId, setExpertId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const expert = EXPERTS.find((e) => e.id === expertId);

  const difficulty = spot.crowd === "低" ? "易上手" : spot.crowd === "中" ? "中等" : "需等位";

  return (
    <div className="px-4 pt-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-[18px] font-semibold text-foreground">AI 辅助拍照</h1>
          <p className="mt-1 text-[11px] text-muted-foreground">参考机位 · 拍摄参数 · 品牌水印海报</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[10px] text-primary">
          <i className="ri-sparkling-2-line" />
          {month.num}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
        {[
          { key: "shoot", label: "AI 拍摄" },
          { key: "poster", label: "海报水印" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as "shoot" | "poster")}
            className={`rounded-full py-1.5 text-[12px] transition ${
              tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 地点选择 */}
      <div className="mt-4">
        <p className="mb-2 text-[10px] text-muted-foreground">选择拍摄地点（{month.num}{month.name}）</p>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {monthSpots.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSpotId(s.id)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] ${
                s.id === spot.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground/70"
              }`}
            >
              {s.name.split("·")[0]}
            </button>
          ))}
        </div>
      </div>

      {tab === "shoot" ? (
        <>
          {/* 参考图 */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground">参考机位 · {spot.name}</p>
              <button
                type="button"
                onClick={() => setGrid((v) => !v)}
                className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] ${
                  grid ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted-foreground"
                }`}
              >
                <i className="ri-grid-line" />
                构图线
              </button>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-border bg-muted shadow-card">
              <img src={spot.image} alt={`${spot.name}参考机位`} className="h-full w-full object-cover object-top" />
              {grid ? (
                <>
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }, (_, i) => (
                      <div key={i} className="border border-white/35" />
                    ))}
                  </div>
                  <span className="absolute left-[33%] top-[33%] size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-foreground/50 px-2 py-[3px] text-[9px] text-white backdrop-blur">
                    主体置于左上三分交点
                  </span>
                </>
              ) : null}
            </div>
          </div>

          {/* AI 拍摄参数 */}
          <div className="mt-4">
            <SectionTitle title="AI 拍摄参数" sub="按点位与当月光线推荐" />
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "推荐焦段", value: LENS_BY_CATEGORY[spot.category] ?? "35mm 定焦", icon: "ri-focus-line" },
                { label: "最佳时段", value: spot.bestTime, icon: "ri-time-line" },
                { label: "适宜天气", value: WEATHER_BY_MONTH[month.id - 1], icon: "ri-sun-cloudy-line" },
                { label: "上手难度", value: difficulty, icon: "ri-bar-chart-line" },
              ].map((p) => (
                <div key={p.label} className="rounded-card border border-border bg-card p-3 shadow-card">
                  <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <i className={`${p.icon} text-primary`} />
                    {p.label}
                  </p>
                  <p className="mt-1.5 text-[12px] font-medium leading-snug text-foreground">{p.value}</p>
                </div>
              ))}
              <div className="col-span-2 flex items-center gap-2 rounded-card border border-primary/25 bg-primary/[0.06] p-3">
                <span className="grid size-8 place-items-center rounded-full bg-primary/15 text-[14px] text-primary">
                  <i className="ri-award-line" />
                </span>
                <p className="text-[11px] text-foreground/80">
                  出片指数 <b className="font-display text-[15px] text-primary">4.{spot.tags.includes("好出片") ? "8" : "3"}</b>
                  <span className="ml-1 text-[10px] text-muted-foreground">/ 5 · 基于机位开阔度与光条件</span>
                </p>
              </div>
            </div>
          </div>

          {/* 现场要点 */}
          <div className="mt-4">
            <SectionTitle title="现场要点" sub="到现场照着做就行" />
            <div className="overflow-hidden rounded-card border border-border bg-card shadow-card">
              {SHOOT_LABELS.map((row, i) => (
                <div key={row.key} className={`flex items-start gap-3 px-3.5 py-2.5 ${i === 4 ? "" : "border-b border-border/70"}`}>
                  <span className="mt-[1px] grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[12px] text-primary">
                    <i className={row.icon} />
                  </span>
                  <div>
                    <p className="text-[9px] text-muted-foreground">{row.label}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-foreground/85">{spot.shoot[row.key]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 我的照片对照 */}
          <div className="mt-4">
            <SectionTitle title="我的照片对照" sub="上传一张，与参考机位并排比对" />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setMyPhoto(URL.createObjectURL(f));
                  showToast("已载入照片，可对照参考图");
                }
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="relative aspect-[3/4] overflow-hidden rounded-card border border-border bg-muted">
                <img src={spot.image} alt="参考" className="h-full w-full object-cover object-top" />
                <span className="absolute bottom-1.5 left-1.5 rounded-full bg-foreground/50 px-2 py-[2px] text-[9px] text-white">参考</span>
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="relative aspect-[3/4] overflow-hidden rounded-card border border-dashed border-border bg-card"
              >
                {myPhoto ? (
                  <>
                    <img src={myPhoto} alt="我的照片" className="h-full w-full object-cover object-top" />
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-primary px-2 py-[2px] text-[9px] text-primary-foreground">我的</span>
                  </>
                ) : (
                  <span className="flex h-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
                    <i className="ri-image-add-line text-2xl" />
                    <span className="text-[10px]">上传自己的照片</span>
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* 大佬建议 */}
          <div className="mt-5">
            <SectionTitle title="大佬建议" sub="常年拍京城的人怎么说" />
            <div className="flex flex-col gap-2">
              {EXPERTS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setExpertId(e.id)}
                  className="flex items-center gap-3 rounded-card border border-border bg-card p-3 text-left shadow-card"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-[12px] text-primary">
                    {e.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <b className="text-[12px] font-medium text-foreground">{e.name}</b>
                      <span className="rounded-full bg-primary/10 px-1.5 py-[1px] text-[9px] text-primary">大佬</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{e.title}</span>
                  </span>
                  <i className="ri-arrow-right-s-line text-muted-foreground" />
                </button>
              ))}
            </div>
          </div>
          <div className="pb-5" />
        </>
      ) : (
        <>
          {/* 海报水印 */}
          <div className="mt-4">
            <p className="mb-2 text-[10px] text-muted-foreground">落款样式</p>
            <div className="grid grid-cols-3 gap-2">
              {MARKS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMarkStyle(m.id)}
                  className={`rounded-card border p-2.5 text-left ${
                    markStyle === m.id ? "border-primary bg-primary/[0.07]" : "border-border bg-card"
                  }`}
                >
                  <span className={`text-[11px] font-medium ${markStyle === m.id ? "text-primary" : "text-foreground"}`}>{m.name}</span>
                  <span className="mt-1 block text-[9px] leading-snug text-muted-foreground">{m.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-card border border-border bg-card px-3.5 py-2.5 shadow-card">
            <div>
              <p className="text-[11px] font-medium text-foreground">显示品牌水印</p>
              <p className="mt-0.5 text-[9px] text-muted-foreground">水印含 LOGO、当月色边框与 Slogan</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showMark}
              onClick={() => setShowMark((v) => !v)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${showMark ? "bg-primary" : "bg-muted"}`}
            >
              <span
                className={`absolute top-[3px] size-[18px] rounded-full bg-card shadow transition-all ${
                  showMark ? "left-[24px]" : "left-[3px]"
                }`}
              />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <PosterCard
                image={myPhoto ?? spot.image}
                spotName={spot.name}
                monthNum={`${month.num}${month.name}`}
                style={markStyle}
                showMark={showMark}
              />
              <p className="mt-1.5 text-center text-[9px] text-muted-foreground">预览（当前为{myPhoto ? "你的照片" : "参考图"}）</p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-10 items-center justify-center gap-1 rounded-full border border-border bg-card text-[11px] text-foreground"
              >
                <i className="ri-image-add-line" />
                {myPhoto ? "更换照片" : "上传照片"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setMyPhoto(URL.createObjectURL(f));
                    showToast("海报已用你的照片排版");
                  }
                }}
              />
              <button
                type="button"
                onClick={() => showToast("海报已生成，长按可保存到相册")}
                className="flex h-10 items-center justify-center gap-1 rounded-full bg-primary text-[11px] text-primary-foreground"
              >
                <i className="ri-download-2-line" />
                保存海报
              </button>
              <button
                type="button"
                onClick={() => showToast("已复制品牌版式说明，可分享给同行的人")}
                className="flex h-10 items-center justify-center gap-1 rounded-full border border-border bg-card text-[11px] text-foreground"
              >
                <i className="ri-share-forward-line" />
                分享模板
              </button>
              <div className="rounded-card border border-primary/20 bg-primary/[0.06] p-2.5">
                <p className="text-[9px] leading-relaxed text-muted-foreground">
                  所有分享物料统一品牌 VI：当月时令色边框 + 辅助纹样 + Slogan，传播时自动带上《京时·十二序》。
                </p>
              </div>
            </div>
          </div>
          <div className="pb-5" />
        </>
      )}

      <Sheet open={expertId !== null} onClose={() => setExpertId(null)} title={expert ? `${expert.name} · 大佬建议` : ""}>
        {expert ? (
          <div className="pb-1">
            <div className="flex items-center gap-2">
              <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-[13px] text-primary">
                {expert.name.slice(0, 1)}
              </span>
              <div>
                <p className="text-[12px] font-medium text-foreground">{expert.title}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">专长 · {expert.category}</p>
              </div>
            </div>
            <p className="mt-3 rounded-card bg-muted p-3 text-[11px] leading-relaxed text-foreground/85">{expert.advice}</p>
            <button
              type="button"
              onClick={() => {
                setExpertId(null);
                showToast("已收藏这条建议");
              }}
              className="mt-3 flex h-9 w-full items-center justify-center gap-1 rounded-full bg-primary text-[11px] text-primary-foreground"
            >
              <i className="ri-bookmark-line" />
              收藏这条建议
            </button>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}