import { useMemo, useState } from "react";
import { EXPERTS } from "@/mocks/community";

export type Thread = {
  liked: boolean;
  likes: number;
  comments: { id: string; user: string; text: string }[];
};

/** 每个点位的初始交流状态（点赞数按 id 稳定生成） */
export function seedThread(spot: { id: string; name: string }): Thread {
  const n = Number(spot.id.replace(/\D/g, "")) || 1;
  return {
    liked: false,
    likes: 68 + (n % 9) * 7,
    comments: [
      { id: "seed-1", user: "路上有风", text: `照 ${spot.name} 这个机位去的，人比想象中少，很稳。` },
      { id: "seed-2", user: "沈书禾", text: "傍晚提前二十分钟到位，光正好落在正面。" },
    ],
  };
}

type Spot = {
  id: string;
  name: string;
  area: string;
  category: string;
  bestTime: string;
  image: string;
  crowd: string;
  shoot: { seat: string; light: string; frame: string; wear: string; avoid: string };
  travel: { metro: string; open: string };
};

type Advice = { id: string; name: string; title: string; text: string };

/** 多给几条建议：本类别的大佬优先，再补两条现场提醒 */
function buildAdvice(spot: Spot): Advice[] {
  const same = EXPERTS.filter((e) => e.category === spot.category);
  const rest = EXPERTS.filter((e) => e.category !== spot.category);
  const ordered = [...same, ...rest];

  const base = ordered.slice(0, 4).map((e) => ({
    id: e.id,
    name: e.name,
    title: e.title,
    text: e.advice,
  }));

  const extra: Advice[] = [
    {
      id: "extra-light",
      name: ordered[0]?.name ?? "周砚秋",
      title: "机位补充 · 现场光",
      text: `${spot.shoot.seat}。${spot.shoot.light}。`,
    },
    {
      id: "extra-tip",
      name: ordered[1]?.name ?? "沈书禾",
      title: "临场提醒 · 别踩坑",
      text: `${spot.shoot.wear}。${spot.shoot.avoid}。`,
    },
  ];

  return [...base, ...extra];
}

/** 具体地址：点位在哪个区、哪条街，便于导航 */
function addressOf(spot: Spot) {
  return `北京市${spot.area} · ${spot.name.replace("·", " ")}`;
}

type Props = {
  spot: Spot;
  thread: Thread;
  onThreadChange: (t: Thread) => void;
  onBack: () => void;
};

export default function SpotDetail({ spot, thread, onThreadChange, onBack }: Props) {
  const [draft, setDraft] = useState("");
  const [grid, setGrid] = useState(true);

  const advice = useMemo(() => buildAdvice(spot), [spot]);
  const address = addressOf(spot);
  const navUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  const toggleLike = () =>
    onThreadChange({ ...thread, liked: !thread.liked, likes: thread.likes + (thread.liked ? -1 : 1) });

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    onThreadChange({
      ...thread,
      comments: [...thread.comments, { id: `c${Date.now()}`, user: "我", text }],
    });
    setDraft("");
  };

  return (
    <div className="flex h-full min-h-full flex-col gap-[4px]">
      <div className="flex shrink-0 flex-col gap-[4px]">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回当月推荐"
          className="flex w-fit shrink-0 items-center gap-[3px] rounded-full border border-border/80 bg-card/85 px-[8px] py-[5px] text-[17.6px] leading-none text-foreground/75 transition active:scale-95"
        >
          <i className="ri-arrow-left-s-line leading-none" />
          返回
        </button>
        <div className="flex items-center gap-[4px]">
          <p className="min-w-0 flex-1 truncate text-[9.5px] font-semibold leading-none text-foreground">{spot.name}</p>
          <span className="shrink-0 rounded-full bg-secondary-100 px-[5px] py-[1px] text-[7px] leading-none text-secondary-900">
            {spot.area}
          </span>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-[5px]">
        {/* 左半：保留景点参考图，下方是具体地址与导航 */}
        <section className="no-scrollbar flex min-h-0 flex-col overflow-y-auto rounded-[10px] border border-border/70 bg-card/85 p-[6px]">
          <div className="relative shrink-0 overflow-hidden rounded-[7px]">
            <img src={spot.image} alt={spot.name} className="aspect-[4/3] w-full object-cover object-top" />
            {grid ? (
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span key={i} className="border border-white/25" />
                ))}
              </div>
            ) : null}
            <span className="absolute bottom-[3px] left-[3px] flex items-center gap-[2px] rounded-full bg-black/45 px-[5px] py-[1px] text-[6px] leading-none text-white">
              <i className="ri-sparkling-2-line leading-none" />
              AI 参考图
            </span>
            <button
              type="button"
              onClick={() => setGrid((v) => !v)}
              aria-pressed={grid}
              className={`absolute right-[3px] top-[3px] flex items-center gap-[2px] rounded-full px-[5px] py-[1px] text-[6.5px] leading-none backdrop-blur-sm transition active:scale-95 ${
                grid ? "bg-primary text-primary-foreground" : "bg-card/85 text-foreground/70"
              }`}
            >
              <i className="ri-grid-line leading-none" />
              构图线
            </button>
          </div>

          <div className="mt-[6px] flex shrink-0 items-center gap-[3px]">
            <i className="ri-map-pin-2-line text-[9px] leading-none text-primary" />
            <p className="text-[8.5px] font-medium leading-none text-foreground">具体地址</p>
            <span className="ml-auto text-[6.5px] leading-none text-muted-foreground">
              {spot.category} · 人流{spot.crowd}
            </span>
          </div>

          <p className="mt-[4px] shrink-0 text-[8px] leading-relaxed text-foreground/85">{address}</p>

          <div className="mt-[4px] flex shrink-0 flex-col gap-[3px]">
            <p className="flex items-start gap-[3px] text-[7px] leading-relaxed text-muted-foreground">
              <i className="ri-subway-line mt-[1px] shrink-0 leading-none text-primary" />
              <span className="min-w-0 flex-1">{spot.travel.metro}</span>
            </p>
            <p className="flex items-start gap-[3px] text-[7px] leading-relaxed text-muted-foreground">
              <i className="ri-time-line mt-[1px] shrink-0 leading-none text-primary" />
              <span className="min-w-0 flex-1">开放 {spot.travel.open}</span>
            </p>
            <p className="flex items-start gap-[3px] text-[7px] leading-relaxed text-muted-foreground">
              <i className="ri-focus-3-line mt-[1px] shrink-0 leading-none text-primary" />
              <span className="min-w-0 flex-1">最佳 {spot.bestTime}</span>
            </p>
          </div>

          <a
            href={navUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-[7px] flex shrink-0 items-center justify-center gap-[3px] rounded-full bg-primary px-[8px] py-[5px] text-[8.5px] font-medium leading-none text-primary-foreground transition active:scale-95"
          >
            <i className="ri-navigation-line leading-none" />
            一键导航到这里
          </a>

          <div className="mt-[6px] shrink-0 rounded-[6px] bg-primary/10 px-[5px] py-[3px] text-[7.5px] leading-relaxed text-foreground/85">
            {spot.shoot.seat}
          </div>
        </section>

        {/* 右半：多条大佬建议 + 点赞与评论交流 */}
        <section className="flex min-h-0 flex-col rounded-[10px] border border-border/70 bg-card/85 p-[6px]">
          <div className="flex shrink-0 items-center gap-[3px]">
            <i className="ri-user-star-line text-[9px] leading-none text-primary" />
            <p className="text-[8.5px] font-medium leading-none text-foreground">大佬建议</p>
            <span className="rounded-full bg-secondary-100 px-[4px] py-[1px] text-[6px] leading-none text-secondary-900">
              {advice.length} 条
            </span>
          </div>

          <div className="no-scrollbar mt-[4px] flex min-h-0 flex-1 flex-col gap-[4px] overflow-y-auto">
            {advice.map((a, i) => (
              <div key={a.id} className="shrink-0 rounded-[7px] border border-border/60 bg-background/60 px-[5px] py-[4px]">
                <div className="flex items-center gap-[3px]">
                  <span className="font-display grid size-[13px] shrink-0 place-items-center rounded-full bg-primary text-[7px] font-semibold text-primary-foreground">
                    {a.name.slice(0, 1)}
                  </span>
                  <span className="shrink-0 text-[8px] font-medium leading-none text-foreground">{a.name}</span>
                  <span className="min-w-0 flex-1 truncate text-[6px] leading-none text-muted-foreground">{a.title}</span>
                  <span className="font-display shrink-0 text-[6px] leading-none text-foreground/35">
                    0{i + 1}
                  </span>
                </div>
                <p className="mt-[3px] text-[7.5px] leading-relaxed text-foreground/80">{a.text}</p>
              </div>
            ))}

            <div className="mt-[2px] flex shrink-0 items-center gap-[4px] border-t border-border/60 pt-[5px]">
              <button
                type="button"
                onClick={toggleLike}
                aria-pressed={thread.liked}
                className={`flex items-center gap-[2px] rounded-full px-[7px] py-[3px] text-[8px] leading-none transition active:scale-95 ${
                  thread.liked ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                }`}
              >
                <i className={`${thread.liked ? "ri-heart-fill" : "ri-heart-line"} leading-none`} />
                {thread.likes}
              </button>
              <span className="flex items-center gap-[2px] text-[7.5px] leading-none text-muted-foreground">
                <i className="ri-chat-3-line leading-none" />
                {thread.comments.length} 条交流
              </span>
            </div>

            <div className="flex shrink-0 flex-col gap-[3px]">
              {thread.comments.map((c) => (
                <div key={c.id} className="rounded-[6px] bg-muted/60 px-[5px] py-[3px]">
                  <p className="text-[6.5px] leading-none text-muted-foreground">{c.user}</p>
                  <p className="mt-[2px] text-[7.5px] leading-relaxed text-foreground/80">{c.text}</p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="mt-[4px] flex shrink-0 items-center gap-[3px] rounded-full border border-border/70 bg-background/70 px-[4px] py-[3px]"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={80}
              aria-label="交流留言"
              placeholder="聊聊这个机位…"
              className="min-w-0 flex-1 border-none bg-transparent text-[7.5px] leading-none text-foreground outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              aria-label="发送留言"
              className="grid size-[14px] shrink-0 place-items-center rounded-full bg-primary text-[8px] text-primary-foreground transition active:scale-95"
            >
              <i className="ri-send-plane-line leading-none" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}