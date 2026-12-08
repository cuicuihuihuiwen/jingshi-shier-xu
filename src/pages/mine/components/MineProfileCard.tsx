import { useApp } from "@/app/store";

/** 顶部身份卡（左头像、右名字与 ID） + 一行三张方形数据卡 */
export default function MineProfileCard() {
  const { favorites, checkins, collected } = useApp();

  const stats = [
    { label: "打卡", value: checkins.length },
    { label: "收藏", value: favorites.length },
    { label: "印章", value: collected.length },
  ];

  return (
    <>
      <section className="rounded-[18px] border border-border bg-card px-4 py-4 shadow-card">
        <div className="flex items-start gap-3.5">
          <span className="font-display grid size-[52px] shrink-0 place-items-center rounded-full bg-primary/10 text-[19px] font-semibold text-primary">
            沈
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex items-center gap-2">
              <h1 className="font-display truncate text-[17px] font-semibold leading-none text-foreground">沈知微</h1>
              <span className="shrink-0 rounded-[4px] bg-primary/10 px-1.5 py-[3px] text-[9px] leading-none text-primary">
                时序行者
              </span>
            </div>
            <p className="mt-2 truncate text-[11px] leading-none text-foreground/60">循时序游赏，把京城走成一卷画</p>
            <p className="mt-2 flex items-center gap-1 truncate text-[9px] leading-none text-muted-foreground/70">
              <i className="ri-fingerprint-line shrink-0 text-[10px] leading-none" />
              ID · JINGSHI-20260216 · 2026.02 加入京时
            </p>
          </div>
        </div>
      </section>

      <div className="mt-2.5 grid grid-cols-3 gap-2.5">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex flex-col items-center rounded-[16px] border border-border bg-card px-2 py-3.5 shadow-card"
          >
            <p className="font-display text-[20px] font-semibold leading-none tabular-nums text-foreground">{s.value}</p>
            <p className="mt-1.5 text-[10px] leading-none text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </>
  );
}