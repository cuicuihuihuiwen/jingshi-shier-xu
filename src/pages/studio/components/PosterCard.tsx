export type MarkStyle = 0 | 1 | 2;

export default function PosterCard({
  image,
  spotName,
  monthNum,
  style,
  showMark,
}: {
  image: string;
  spotName: string;
  monthNum: string;
  style: MarkStyle;
  showMark: boolean;
}) {
  return (
    <div
      className="relative overflow-hidden rounded-[6px] bg-card shadow-lift"
      style={{ border: "5px solid rgb(var(--f-primary))", padding: 4 }}
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-[2px]">
        <img src={image} alt={spotName} className="h-full w-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25" />

        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          <span className="grid size-5 place-items-center rounded-[4px] bg-white/90 text-[8px] font-semibold text-[#9E2B25]">京</span>
          <span className="text-[9px] tracking-[0.16em] text-white/90">京时·十二序</span>
        </div>

        <p className="absolute bottom-3 left-2.5 max-w-[80%] font-display text-[13px] font-semibold leading-snug text-white">
          {spotName}
        </p>
        <p className="absolute bottom-1.5 left-2.5 text-[7px] tracking-[0.14em] text-white/70">
          {monthNum} · 循十二时序 · 赴京城之约
        </p>

        {showMark && style === 0 ? (
          <div className="absolute bottom-3 right-2.5 grid size-10 place-items-center rounded-[4px] border border-white/40 bg-[#9E2B25]/95 text-center">
            <span className="font-display text-[9px] leading-tight text-white">
              京时
              <br />
              落款
            </span>
          </div>
        ) : null}

        {showMark && style === 1 ? (
          <div className="absolute right-2 top-8 flex flex-col items-center gap-0.5 rounded-[3px] border border-white/35 bg-black/25 px-1.5 py-2 backdrop-blur-sm">
            {["京", "华", "十", "二", "序"].map((c) => (
              <span key={c} className="font-display text-[9px] leading-none text-white/95">
                {c}
              </span>
            ))}
          </div>
        ) : null}

        {showMark && style === 2 ? (
          <div className="absolute bottom-2 right-2 flex items-center gap-1">
            <span className="h-[1px] w-4 bg-white/60" />
            <span className="text-[7px] tracking-[0.2em] text-white/85">JINGSHI</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}