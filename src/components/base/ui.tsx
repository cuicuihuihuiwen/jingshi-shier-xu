import { useEffect, type ReactNode } from "react";

export function Tag({ children, tone = "soft" }: { children: ReactNode; tone?: "soft" | "line" | "solid" }) {
  const cls =
    tone === "solid"
      ? "bg-primary text-primary-foreground"
      : tone === "line"
        ? "border border-border text-muted-foreground"
        : "bg-primary/10 text-primary";
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-[3px] text-[10px] leading-none ${cls}`}>{children}</span>;
}

export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="h-3.5 w-[3px] rounded-full bg-primary" aria-hidden />
          <h2 className="font-display text-[17px] font-semibold leading-none text-foreground">{title}</h2>
        </div>
        {sub ? <p className="mt-1.5 pl-[11px] text-[11px] leading-relaxed text-muted-foreground">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Sheet({
  open,
  onClose,
  children,
  title,
  full = false,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  full?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex flex-col justify-end">
      <button type="button" aria-label="关闭" onClick={onClose} className="absolute inset-0 bg-foreground/35 backdrop-blur-[2px]" />
      <div
        className={`relative sheet-up flex flex-col overflow-hidden rounded-t-[22px] bg-card shadow-lift ${
          full ? "max-h-[92vh]" : "max-h-[80vh]"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="收起"
            className="grid size-7 place-items-center rounded-full bg-muted text-muted-foreground"
          >
            <i className="ri-close-line text-base" />
          </button>
        </div>
        <div className="no-scrollbar overflow-y-auto px-5 pb-6">{children}</div>
      </div>
    </div>
  );
}

export function Toast({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="pointer-events-none fixed bottom-[86px] left-1/2 z-[90] -translate-x-1/2 float-in">
      <div className="whitespace-nowrap rounded-full bg-foreground/90 px-4 py-2 text-xs text-background shadow-lift">{text}</div>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-border bg-card/60 py-10 text-center">
      <i className="ri-compass-3-line text-2xl text-muted-foreground/60" />
      <p className="text-xs text-muted-foreground">{text}</p>
    </div>
  );
}