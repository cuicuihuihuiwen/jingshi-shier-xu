import { useMemo, useState } from "react";
import { useApp, type Post } from "@/app/store";
import { CATEGORIES } from "@/mocks/community";
import ComposePost from "./ComposePost";

const RATIOS = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[4/3]", "aspect-[5/6]"];

/** 左侧：探索瀑布流（每排 3 帖）+ 顶部搜索 + 右下角发布 */
export default function ExploreBoard() {
  const { posts, likePost, addComment } = useApp();
  const [keyword, setKeyword] = useState("");
  const [cat, setCat] = useState("全部");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState("");

  const list = useMemo(() => {
    const key = keyword.trim().toLowerCase();
    return posts.filter((p) => {
      const matchCat = cat === "全部" || p.category === cat;
      const matchKey =
        !key || [p.title, p.content, p.location, p.author, p.category].join(" ").toLowerCase().includes(key);
      return matchCat && matchKey;
    });
  }, [posts, keyword, cat]);

  const detail: Post | undefined = detailId ? posts.find((p) => p.id === detailId) : undefined;

  if (composing) {
    return <ComposePost onDone={() => setComposing(false)} />;
  }

  if (detail) {
    const send = () => {
      const text = draft.trim();
      if (!text) return;
      addComment(detail.id, text);
      setDraft("");
    };

    return (
      <div className="flex h-full min-h-full flex-col gap-[4px]">
        <button
          type="button"
          onClick={() => {
            setDetailId(null);
            setDraft("");
          }}
          className="flex w-fit shrink-0 items-center gap-[3px] rounded-full border border-border/80 bg-card/85 px-[8px] py-[5px] text-[17.6px] leading-none text-foreground/75 transition active:scale-95"
        >
          <i className="ri-arrow-left-s-line leading-none" />
          返回
        </button>

        <div className="grid min-h-0 flex-1 grid-cols-2 gap-[5px]">
          {/* 左：原始帖子完整体保留 */}
          <article className="no-scrollbar flex min-h-0 flex-col overflow-y-auto rounded-[10px] border border-border/70 bg-card/85">
            <img src={detail.image} alt={detail.title} className="aspect-[4/3] w-full shrink-0 object-cover object-top" />
            <div className="p-[6px]">
              <p className="text-[10px] font-semibold leading-snug text-foreground">{detail.title}</p>
              <div className="mt-[3px] flex flex-wrap items-center gap-[5px] text-[7px] leading-none text-muted-foreground">
                <span className="flex items-center gap-[2px]">
                  <i className="ri-user-3-line leading-none" />
                  {detail.author}
                </span>
                <span className="flex items-center gap-[2px]">
                  <i className="ri-map-pin-2-line leading-none text-primary" />
                  {detail.location}
                </span>
                <span>{detail.time}</span>
              </div>
              <p className="mt-[5px] text-[8.5px] leading-relaxed text-foreground/75">{detail.content}</p>

              <div className="mt-[6px] flex items-center gap-[5px]">
                <button
                  type="button"
                  onClick={() => likePost(detail.id)}
                  className="flex items-center gap-[3px] rounded-full bg-primary/10 px-[8px] py-[3px] text-[8px] leading-none text-primary transition active:scale-95"
                >
                  <i className="ri-heart-line leading-none" />
                  {detail.likes}
                </button>
                <span className="rounded-full bg-secondary-100 px-[6px] py-[2px] text-[7px] leading-none text-secondary-900">
                  {detail.category}
                </span>
              </div>
            </div>
          </article>

          {/* 右：评论交流区 */}
          <section className="flex min-h-0 flex-col rounded-[10px] border border-border/70 bg-card/85 p-[6px]">
            <div className="flex shrink-0 items-center gap-[3px]">
              <i className="ri-chat-3-line text-[9px] leading-none text-primary" />
              <p className="text-[8.5px] font-medium leading-none text-foreground">评论交流</p>
              <span className="ml-auto text-[6.5px] leading-none text-muted-foreground">
                {detail.comments.length} 条
              </span>
            </div>

            <div className="no-scrollbar mt-[4px] flex min-h-0 flex-1 flex-col gap-[3px] overflow-y-auto">
              {detail.comments.length ? (
                detail.comments.map((c) => (
                  <div key={c.id} className="rounded-[7px] bg-muted/60 px-[5px] py-[4px]">
                    <div className="flex items-center gap-[3px]">
                      <span className="font-display grid size-[12px] shrink-0 place-items-center rounded-full bg-primary/10 text-[6.5px] font-semibold text-primary">
                        {c.user.slice(0, 1)}
                      </span>
                      <p className="text-[7px] leading-none text-foreground/65">{c.user}</p>
                      {c.likes ? (
                        <span className="ml-auto flex items-center gap-[1px] text-[6px] leading-none text-muted-foreground">
                          <i className="ri-heart-line leading-none text-primary" />
                          {c.likes}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-[3px] text-[8px] leading-relaxed text-foreground/80">{c.text}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-[7px] border border-dashed border-border bg-card/60 px-[6px] py-[10px] text-center">
                  <i className="ri-chat-smile-2-line text-[12px] leading-none text-muted-foreground" />
                  <p className="mt-[4px] text-[8px] leading-relaxed text-muted-foreground">
                    还没有人留言，说点什么吧。
                  </p>
                </div>
              )}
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
                aria-label="写下你的评论"
                placeholder="写下你的评论…"
                className="min-w-0 flex-1 border-none bg-transparent text-[7.5px] leading-none text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                aria-label="发送评论"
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

  return (
    <div className="flex min-h-full flex-col">
      <form
        onSubmit={(e) => {
          e.preventDefault();
        }}
        className="sticky top-0 z-10 flex shrink-0 items-center gap-[4px] rounded-full border border-border/70 bg-card/90 px-[4px] py-[3px] pl-[7px] backdrop-blur-md"
      >
        <i className="ri-search-line shrink-0 text-[10px] leading-none text-muted-foreground" />
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜机位、胡同、作者"
          aria-label="搜索京友分享"
          className="min-w-0 flex-1 border-none bg-transparent text-[8.5px] leading-none text-foreground outline-none placeholder:text-muted-foreground"
        />
        {keyword ? (
          <button
            type="button"
            onClick={() => setKeyword("")}
            aria-label="清空搜索"
            className="grid size-[14px] shrink-0 place-items-center rounded-full text-[9px] text-muted-foreground"
          >
            <i className="ri-close-line leading-none" />
          </button>
        ) : null}
        <button
          type="submit"
          aria-label="搜索"
          className="grid size-[17px] shrink-0 place-items-center rounded-full bg-primary text-[9px] text-primary-foreground transition active:scale-95"
        >
          <i className="ri-arrow-right-line leading-none" />
        </button>
      </form>

      <div className="no-scrollbar mt-[4px] flex shrink-0 gap-[3px] overflow-x-auto pb-[1px]">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`shrink-0 rounded-full border px-[5px] py-[2px] text-[7.5px] leading-none transition ${
              cat === c
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/70 bg-card/70 text-foreground/70"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="mt-[5px] columns-3 gap-[5px]">
          {list.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setDetailId(p.id)}
              className="mb-[5px] block w-full break-inside-avoid overflow-hidden rounded-[9px] border border-border/70 bg-card/80 text-left transition active:scale-[0.98]"
            >
              <img
                src={p.image}
                alt={p.title}
                className={`${RATIOS[i % RATIOS.length]} w-full object-cover object-top`}
              />
              <div className="p-[4px]">
                <p className="line-clamp-2 text-[8px] font-medium leading-tight text-foreground">{p.title}</p>
                <div className="mt-[3px] flex items-center gap-[3px] text-[6.5px] leading-none text-muted-foreground">
                  <span className="truncate">{p.author}</span>
                  <span className="flex shrink-0 items-center gap-[1px]">
                    <i className="ri-heart-line leading-none text-primary" />
                    {p.likes}
                  </span>
                </div>
                <p className="mt-[2px] flex items-center gap-[1px] text-[6.5px] leading-none text-muted-foreground">
                  <i className="ri-map-pin-2-line shrink-0 leading-none text-primary" />
                  <span className="truncate">{p.location}</span>
                </p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-[12px] rounded-[9px] border border-dashed border-border bg-card/60 px-[8px] py-[10px] text-center">
          <i className="ri-search-2-line text-[12px] leading-none text-muted-foreground" />
          <p className="mt-[4px] text-[8px] leading-relaxed text-muted-foreground">
            没有找到「{keyword || cat}」相关的分享，换个词试试。
          </p>
        </div>
      )}

      {/* 右下角发布入口：滚动时始终停在面板底部右侧 */}
      <div className="pointer-events-none sticky bottom-0 z-20 mt-auto flex justify-end pt-[4px]">
        <button
          type="button"
          onClick={() => setComposing(true)}
          className="pointer-events-auto flex items-center gap-[3px] rounded-full bg-primary py-[5px] pl-[6px] pr-[8px] text-[8.5px] leading-none text-primary-foreground shadow-[0_6px_16px_rgba(0,0,0,0.28)] transition active:scale-95"
        >
          <i className="ri-add-line text-[10px] leading-none" />
          发布
        </button>
      </div>
    </div>
  );
}