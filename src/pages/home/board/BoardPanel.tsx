import type { ReactNode } from "react";

type Props = {
  icon: string;
  title: string;
  meta?: string;
  action?: ReactNode;
  compact?: boolean;
  children: ReactNode;
};

/** 三块大画面共用的琉璃外框 */
export default function BoardPanel({ icon, title, meta, action, compact, children }: Props) {
  return (
    <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-[14px] border border-white/45 bg-card/55 shadow-[0_10px_26px_rgba(0,0,0,0.14)] backdrop-blur-md">
      <header
        className={`flex shrink-0 items-center gap-[5px] ${
          compact ? "justify-center px-[2px] pb-[4px] pt-[6px]" : "px-[8px] pb-[5px] pt-[7px]"
        }`}
      >
        <span className="grid size-[17px] shrink-0 place-items-center rounded-full bg-primary/10 text-[10px] text-primary">
          <i className={`${icon} leading-none`} />
        </span>
        <h2 className="shrink-0 truncate text-[11px] font-semibold leading-none text-foreground">
          {compact ? title.slice(-2) : title}
        </h2>
        {meta && !compact ? (
          <span className="min-w-0 truncate text-[8px] leading-none text-muted-foreground">{meta}</span>
        ) : null}
        {action ? <div className="ml-auto shrink-0">{action}</div> : null}
      </header>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-[8px] pb-[8px]">
        {children}
      </div>
    </section>
  );
}