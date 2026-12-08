import { useState } from "react";
import { CATEGORIES } from "@/mocks/community";
import { useApp } from "@/app/store";
import PostOverlay from "./components/PostOverlay";
import PublishSheet from "./components/PublishSheet";
import { Empty } from "@/components/base/ui";

export default function ExplorePage() {
  const { posts, likePost } = useApp();
  const [sort, setSort] = useState<"new" | "hot">("new");
  const [cat, setCat] = useState("全部");
  const [drop, setDrop] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const filtered = posts.filter((p) => cat === "全部" || p.category === cat);
  const list = sort === "hot" ? [...filtered].sort((a, b) => b.likes - a.likes) : filtered;
  const active = posts.find((p) => p.id === activeId);

  return (
    <div className="relative px-3 pt-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex rounded-full bg-muted p-0.5">
          {[
            { key: "new", label: "最新" },
            { key: "hot", label: "最热" },
          ].map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSort(s.key as "new" | "hot")}
              className={`rounded-full px-3 py-1 text-[11px] transition ${
                sort === s.key ? "bg-card font-medium text-foreground shadow-card" : "text-muted-foreground"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setDrop((v) => !v)}
            aria-expanded={drop}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] ${
              drop ? "border-primary/40 bg-primary/10 text-primary" : "border-border bg-card text-foreground/75"
            }`}
          >
            <i className="ri-filter-3-line" />
            {cat}
            <i className={`ri-arrow-down-s-line text-[13px] transition ${drop ? "rotate-180" : ""}`} />
          </button>
          {drop ? (
            <>
              <button type="button" aria-label="收起筛选" onClick={() => setDrop(false)} className="fixed inset-0 z-10 cursor-default" />
              <div className="absolute right-0 top-[34px] z-20 w-[132px] overflow-hidden rounded-[14px] border border-border bg-card py-1 shadow-lift">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCat(c);
                      setDrop(false);
                    }}
                    className={`flex w-full items-center justify-between px-3 py-2 text-[11px] ${
                      cat === c ? "bg-primary/[0.07] text-primary" : "text-foreground/75"
                    }`}
                  >
                    {c}
                    {cat === c ? <i className="ri-check-line" /> : null}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <p className="mt-2 px-0.5 text-[10px] text-muted-foreground">
        京友分享 · {list.length} 条{sort === "hot" ? "最热" : "最新"} · {cat}
      </p>

      {list.length === 0 ? (
        <div className="mt-4">
          <Empty text="这个分类还没有分享，点右下角发一条" />
        </div>
      ) : (
        <div className="mt-2 columns-2 gap-2.5 [&>*]:mb-2.5">
          {list.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveId(p.id)}
              className="block w-full break-inside-avoid overflow-hidden rounded-[14px] border border-border bg-card text-left shadow-card"
            >
              <img src={p.image} alt={p.title} className="w-full object-cover object-top" />
              <div className="p-2">
                <p className="line-clamp-2 text-[11px] font-medium leading-snug text-foreground">{p.title}</p>
                <div className="mt-1.5 flex items-center gap-1 text-[9px] text-muted-foreground">
                  <i className="ri-map-pin-2-line text-primary" />
                  <span className="truncate">{p.location}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[9px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="grid size-4 place-items-center rounded-full bg-primary/10 text-[8px] text-primary">
                      {p.author.slice(0, 1)}
                    </span>
                    {p.author}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <i className="ri-heart-line" />
                    {p.likes}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="pb-6" />

      <button
        type="button"
        onClick={() => setPublishing(true)}
        aria-label="发布分享"
        className="fixed bottom-[82px] right-4 z-40 grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lift"
      >
        <i className="ri-add-line text-xl" />
      </button>

      {active ? (
        <PostOverlay
          post={active}
          onClose={() => setActiveId(null)}
          onLike={() => likePost(active.id)}
        />
      ) : null}

      <PublishSheet open={publishing} onClose={() => setPublishing(false)} defaultCategory={cat} />
    </div>
  );
}