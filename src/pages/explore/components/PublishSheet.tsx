import { useRef, useState } from "react";
import { Sheet } from "@/components/base/ui";
import { useApp, type Post } from "@/app/store";
import { CATEGORIES } from "@/mocks/community";
import { SPOTS } from "@/mocks/spots";

export default function PublishSheet({
  open,
  onClose,
  defaultCategory,
}: {
  open: boolean;
  onClose: () => void;
  defaultCategory: string;
}) {
  const { addPost, showToast } = useApp();
  const [photo, setPhoto] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [cat, setCat] = useState(defaultCategory === "全部" ? "城市公园" : defaultCategory);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setPhoto(null);
    setTitle("");
    setContent("");
    setLocation("");
  };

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
    reset();
    onClose();
    showToast("已发布，京友可以在瀑布流看到");
  };

  return (
    <Sheet open={open} onClose={onClose} title="发布分享" full>
      <div className="pb-2">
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
          className="relative grid h-[132px] w-full place-items-center overflow-hidden rounded-card border border-dashed border-border bg-muted"
        >
          {photo ? (
            <img src={photo} alt="分享照片" className="h-full w-full object-cover object-top" />
          ) : (
            <span className="flex flex-col items-center gap-1.5 text-muted-foreground">
              <i className="ri-camera-3-line text-2xl" />
              <span className="text-[11px]">上传拍摄作品</span>
              <span className="text-[9px] text-muted-foreground/70">建议横竖构图均可，会按原比例展示</span>
            </span>
          )}
        </button>

        <div className="mt-3">
          <label className="text-[10px] text-muted-foreground" htmlFor="post-title">
            标题
          </label>
          <input
            id="post-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={40}
            placeholder="例如：五塔寺的古银杏，落了一地金"
            className="mt-1 h-10 w-full rounded-field border border-border bg-background px-3 text-[12px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between">
            <label className="text-[10px] text-muted-foreground" htmlFor="post-content">
              心得
            </label>
            <span className="text-[9px] text-muted-foreground">{content.length}/500</span>
          </div>
          <textarea
            id="post-content"
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, 500))}
            rows={4}
            placeholder="机位、光线、几点到的、有什么坑…写下你会告诉朋友的那些话"
            className="mt-1 w-full rounded-field border border-border bg-background px-3 py-2.5 text-[12px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="mt-3">
          <label className="text-[10px] text-muted-foreground" htmlFor="post-loc">
            定位
          </label>
          <input
            id="post-loc"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="例如：五塔寺 石刻艺术博物馆"
            className="mt-1 h-10 w-full rounded-field border border-border bg-background px-3 text-[12px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="mt-3">
          <p className="text-[10px] text-muted-foreground">分类</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {CATEGORIES.filter((c) => c !== "全部").map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`rounded-full border px-2.5 py-1 text-[11px] ${
                  cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground/70"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <button type="button" onClick={submit} className="mt-4 flex h-10 w-full items-center justify-center gap-1 rounded-full bg-primary text-[12px] font-medium text-primary-foreground">
          <i className="ri-send-plane-line" />
          发布到探索
        </button>
        <p className="mt-2 text-center text-[9px] text-muted-foreground">发布内容会先展示在本地京友瀑布流，不含评论互撕与陌生人私信</p>
      </div>
    </Sheet>
  );
}