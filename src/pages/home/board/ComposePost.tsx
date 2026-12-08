import { useRef, useState } from "react";
import { useApp, type Post } from "@/app/store";
import { CATEGORIES } from "@/mocks/community";
import { SPOTS } from "@/mocks/spots";

/** 左下角悬浮入口打开的紧凑发布表单（不离开探索面板） */
export default function ComposePost({ onDone }: { onDone: () => void }) {
  const { addPost, showToast } = useApp();
  const [photo, setPhoto] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [cat, setCat] = useState("城市公园");
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = () => {
    if (!title.trim()) {
      showToast("先给这条分享起个标题吧");
      return;
    }
    const post: Post = {
      id: `p${Date.now()}`,
      title: title.trim(),
      content: content.trim() || "在点位现场随手记下的一点感受。",
      image: photo ?? SPOTS[0].image,
      location: location.trim() || "北京 · 未标注点位",
      category: cat,
      author: "我",
      likes: 0,
      time: "刚刚",
      comments: [],
    };
    addPost(post);
    onDone();
    showToast("已发布，京友可以在瀑布流看到");
  };

  return (
    <div className="flex min-h-full flex-col gap-[5px]">
      <div className="flex shrink-0 items-center gap-[4px]">
        <button
          type="button"
          onClick={onDone}
          className="flex items-center gap-[2px] rounded-full border border-border/80 bg-card/85 px-[6px] py-[2px] text-[8px] leading-none text-foreground/75 transition active:scale-95"
        >
          <i className="ri-arrow-left-s-line leading-none" />
          返回瀑布流
        </button>
        <p className="text-[9.5px] font-semibold leading-none text-foreground">发布分享</p>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setPhoto(URL.createObjectURL(f));
        }}
      />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="relative grid h-[52px] w-full shrink-0 place-items-center overflow-hidden rounded-[9px] border border-dashed border-border bg-muted/70"
      >
        {photo ? (
          <img src={photo} alt="分享照片" className="h-full w-full object-cover object-top" />
        ) : (
          <span className="flex items-center gap-[4px] text-muted-foreground">
            <i className="ri-camera-3-line text-[11px] leading-none" />
            <span className="text-[8px] leading-none">上传拍摄作品</span>
          </span>
        )}
      </button>

      <div className="grid grid-cols-2 gap-[4px]">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={40}
          aria-label="标题"
          placeholder="标题：例如 五塔寺的古银杏"
          className="h-[20px] w-full min-w-0 rounded-full border border-border bg-background px-[6px] text-[8px] leading-none text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          aria-label="定位"
          placeholder="定位：例如 五塔寺"
          className="h-[20px] w-full min-w-0 rounded-full border border-border bg-background px-[6px] text-[8px] leading-none text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
        />
      </div>

      <div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value.slice(0, 500))}
          rows={3}
          aria-label="心得"
          placeholder="机位、光线、几点到的、有什么坑…"
          className="w-full rounded-[9px] border border-border bg-background px-[6px] py-[4px] text-[8.5px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
        />
        <p className="mt-[2px] text-right text-[7px] leading-none text-muted-foreground">{content.length}/500</p>
      </div>

      <div className="flex flex-wrap gap-[3px]">
        {CATEGORIES.filter((c) => c !== "全部").map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full border px-[6px] py-[2px] text-[7.5px] leading-none transition ${
              cat === c
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/70 bg-card/70 text-foreground/70"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-auto flex shrink-0 items-center gap-[4px]">
        <button
          type="button"
          onClick={onDone}
          className="h-[22px] flex-1 rounded-full border border-border/70 bg-card/80 text-[8.5px] leading-none text-foreground/70"
        >
          取消
        </button>
        <button
          type="button"
          onClick={submit}
          className="flex h-[22px] flex-[1.4] items-center justify-center gap-[3px] rounded-full bg-primary text-[8.5px] leading-none text-primary-foreground transition active:scale-95"
        >
          <i className="ri-send-plane-line leading-none" />
          发布到探索
        </button>
      </div>
    </div>
  );
}