import { useApp } from "@/app/store";
import { STAMPS } from "@/mocks/activities";
import { MONTHS } from "@/mocks/months";
import { MONTH_PALETTES } from "@/app/theme";

/** 「我的」页里原地展开的集章馆：只铺开十二枚时令印章，不含其它内容 */
export default function StampGallery() {
  const { collected, showToast } = useApp();

  return (
    <section className="rounded-card border border-border bg-card px-3 py-3 shadow-card">
      <div className="grid grid-cols-4 gap-2">
        {STAMPS.map((s) => {
          const got = collected.includes(s.monthId);
          const month = MONTHS[s.monthId - 1];
          const palette = MONTH_PALETTES[s.monthId - 1];

          return (
            <button
              key={s.monthId}
              type="button"
              onClick={() => showToast(got ? `${s.name} · 已收集` : `${s.name} · 尚未解锁`)}
              className="flex flex-col items-center gap-1.5 rounded-[13px] border border-border bg-background/60 px-1 py-2 transition active:scale-[0.97]"
            >
              <span
                className="grid size-[40px] place-items-center rounded-full border"
                style={
                  got
                    ? {
                        background: `rgb(${palette.primary} / 0.12)`,
                        borderColor: `rgb(${palette.primary} / 0.45)`,
                      }
                    : undefined
                }
              >
                <span
                  className={`font-display text-[12px] font-semibold leading-none ${got ? "" : "text-muted-foreground/45"}`}
                  style={got ? { color: `rgb(${palette.primary})` } : undefined}
                >
                  {s.name}
                </span>
              </span>
              <span className={`text-[8.5px] leading-none ${got ? "text-foreground/70" : "text-muted-foreground/55"}`}>
                {month.num}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}