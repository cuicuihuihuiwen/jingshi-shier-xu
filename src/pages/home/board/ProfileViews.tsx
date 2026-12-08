import { useRef, useState } from "react";
import { useApp } from "@/app/store";
import { SPOTS } from "@/mocks/spots";
import { MONTHS } from "@/mocks/months";

export type ProfileView = "poster" | "fav" | "foot" | "feedback";

const TITLES: Record<ProfileView, string> = {
  poster: "我的海报",
  fav: "我的收藏",
  foot: "打卡足迹",
  feedback: "意见反馈",
};

/** 离线版：反馈只落在 localStorage，不再请求线上表单接口 */
const TOPICS = ["功能建议", "内容纠错", "体验问题"];

/** 窄栏里的空状态：一行图标 + 一句短提示 */
function RailEmpty({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="w-full shrink-0 rounded-[7px] border border-dashed border-border/70 bg-card/50 px-[3px] py-[8px] text-center">
      <i className={`${icon} text-[10px] leading-none text-muted-foreground`} />
      <p className="mt-[3px] text-[5px] leading-[1.4] text-muted-foreground">{text}</p>
    </div>
  );
}

function PosterList() {
  const { favorites, showToast } = useApp();
  const spots = SPOTS.filter((s) => favorites.includes(s.id)).slice(0, 6);

  if (!spots.length) return <RailEmpty icon="ri-image-2-line" text="还没有海报，先去收藏点位" />;

  return (
    <>
      {spots.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => showToast(`${s.name} · 海报可长按保存`)}
          className="relative w-full shrink-0 overflow-hidden rounded-[7px] border border-border/70 bg-card/80 text-left transition active:scale-[0.97]"
        >
          <img src={s.image} alt={s.name} className="aspect-[3/4] w-full object-cover object-top" />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/80 to-transparent px-[3px] pb-[2px] pt-[9px]">
            <span className="block truncate text-[5.5px] leading-tight text-background-50">{s.name}</span>
            <span className="mt-[1px] block text-[4.5px] leading-none text-background-50/75">
              {MONTHS[s.monthId - 1].num} · {MONTHS[s.monthId - 1].name}
            </span>
          </span>
        </button>
      ))}
    </>
  );
}

function FavoriteList() {
  const { favorites, showToast } = useApp();
  const spots = SPOTS.filter((s) => favorites.includes(s.id));

  if (!spots.length) return <RailEmpty icon="ri-bookmark-3-line" text="还没有收藏，点位详情可收藏" />;

  return (
    <>
      {spots.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => showToast(`${s.name} · 已收藏`)}
          className="flex w-full shrink-0 flex-col gap-[2px] overflow-hidden rounded-[7px] border border-border/70 bg-card/80 p-[2px] text-left transition active:scale-[0.97]"
        >
          <img
            src={s.image}
            alt={s.name}
            className="aspect-[4/3] w-full rounded-[5px] object-cover object-top"
          />
          <p className="w-full truncate px-[1px] text-[5.5px] leading-tight text-foreground">{s.name}</p>
          <span className="flex w-full items-center gap-[1px] px-[1px] text-[4.5px] leading-none text-muted-foreground">
            <i className="ri-map-pin-2-line shrink-0 leading-none text-primary" />
            <span className="min-w-0 truncate">{s.area}</span>
          </span>
        </button>
      ))}
    </>
  );
}

function FootList() {
  const { checkins, showToast } = useApp();
  const spots = checkins
    .map((id) => SPOTS.find((s) => s.id === id))
    .filter((s): s is (typeof SPOTS)[number] => Boolean(s));

  if (!spots.length) return <RailEmpty icon="ri-footprint-line" text="还没有打卡，去点位完成打卡" />;

  return (
    <>
      {spots.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => showToast(`${s.name} · 打卡记录`)}
          className="flex w-full shrink-0 flex-col gap-[2px] overflow-hidden rounded-[7px] border border-border/70 bg-card/80 p-[2px] text-left transition active:scale-[0.97]"
        >
          <img
            src={s.image}
            alt={s.name}
            className="aspect-[4/3] w-full rounded-[5px] object-cover object-top"
          />
          <div className="flex w-full items-center gap-[1px] px-[1px]">
            <p className="min-w-0 flex-1 truncate text-[5.5px] leading-tight text-foreground">{s.name}</p>
            <i className="ri-checkbox-circle-fill shrink-0 text-[6px] leading-none text-primary" />
          </div>
          <span className="w-full truncate px-[1px] text-[4.5px] leading-none text-muted-foreground">
            {MONTHS[s.monthId - 1].num} · 已打卡
          </span>
        </button>
      ))}
    </>
  );
}

/** 意见反馈：窄栏内一列小控件，提交到站内表单 */
function FeedbackForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [topic, setTopic] = useState("功能建议");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const payload = new FormData(form);
    const honey = String(payload.get("website_alt") ?? "").trim();
    payload.delete("website_alt");

    if (honey) {
      setStatus("ok");
      setMessage("反馈已收到，谢谢");
      form.reset();
      setNote("");
      return;
    }

    if (!note.trim()) {
      setStatus("error");
      setMessage("写一句说明再提交");
      return;
    }

    setStatus("sending");
    setMessage("");
    try {
      // 离线版：不再请求线上表单接口，直接把反馈存在本地，交互与线上一致
      const record = Object.fromEntries(payload.entries());
      const saved = JSON.parse(localStorage.getItem("jingshi.feedback") || "[]") as unknown[];
      saved.push({ ...record, at: new Date().toISOString() });
      localStorage.setItem("jingshi.feedback", JSON.stringify(saved.slice(-50)));
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      setStatus("ok");
      setMessage("反馈已收到，谢谢");
      form.reset();
      setNote("");
    } catch {
      setStatus("error");
      setMessage("提交失败，稍后再试");
    }
  };

  return (
    <form
      ref={formRef}
      data-readdy-form
      onSubmit={handleSubmit}
      className="box-border flex w-full min-w-0 shrink-0 flex-col gap-[3px] rounded-[7px] border border-border/70 bg-card/70 p-[3px]"
    >
      <div className="flex w-full min-w-0 flex-col gap-[2px]">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopic(t)}
            aria-pressed={topic === t}
            className={`w-full min-w-0 truncate rounded-full px-[3px] py-[2px] text-[5px] leading-none transition ${
              topic === t
                ? "bg-primary text-primary-foreground"
                : "border border-border/70 bg-background/60 text-foreground/70"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <input type="hidden" name="topic" value={topic} />

      <input
        name="note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={200}
        placeholder="写一句反馈…"
        aria-label="反馈内容"
        className="box-border w-full min-w-0 border-none bg-background/70 px-[3px] py-[3px] text-[5.5px] leading-tight text-foreground outline-none placeholder:text-muted-foreground"
      />

      <input
        type="text"
        name="website_alt"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        readOnly
        className="rail-hp"
      />

      <button
        type="submit"
        disabled={status === "sending"}
        className="flex w-full min-w-0 items-center justify-center gap-[2px] rounded-full bg-primary px-[3px] py-[3px] text-[5.5px] leading-none text-primary-foreground transition active:scale-95 disabled:opacity-60"
      >
        <i className="ri-send-plane-line leading-none" />
        {status === "sending" ? "提交中" : "提交反馈"}
      </button>

      {message ? (
        <p
          className={`w-full text-[4.5px] leading-[1.4] ${
            status === "error" ? "text-primary" : "text-foreground/70"
          }`}
        >
          {message}
        </p>
      ) : (
        <p className="w-full text-[4.5px] leading-[1.4] text-muted-foreground/80">你的反馈会按月整理</p>
      )}
    </form>
  );
}

/** 个人卡片内部的一条子页面：顶部返回 + 下方内容，全部留在原栏内 */
export default function ProfileSubView({ view, onBack }: { view: ProfileView; onBack: () => void }) {
  return (
    <div className="flex h-full min-h-0 w-full flex-col px-[4px] pb-[7px] pt-[34px]">
      <div className="flex w-full shrink-0 items-center gap-[2px]">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回个人中心"
          className="flex min-w-0 shrink-0 items-center gap-[2px] rounded-full border border-border/80 bg-card/85 px-[4px] py-[3px] text-[6px] leading-none text-foreground/80 transition active:scale-95"
        >
          <i className="ri-arrow-left-s-line text-[9px] leading-none" />
          返回
        </button>
        <p className="min-w-0 flex-1 truncate text-[6.5px] font-semibold leading-none text-foreground">
          {TITLES[view]}
        </p>
      </div>

      <div className="no-scrollbar mt-[4px] flex min-h-0 w-full flex-1 flex-col gap-[4px] overflow-x-hidden overflow-y-auto">
        {view === "poster" ? <PosterList /> : null}
        {view === "fav" ? <FavoriteList /> : null}
        {view === "foot" ? <FootList /> : null}
        {view === "feedback" ? <FeedbackForm /> : null}
      </div>
    </div>
  );
}