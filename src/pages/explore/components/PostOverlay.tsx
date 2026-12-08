import { useEffect, useState } from "react";
import { Sheet } from "@/components/base/ui";
import { EXPERTS } from "@/mocks/community";
import { useApp, type Post } from "@/app/store";

export default function PostOverlay({ post, onClose, onLike }: { post: Post; onClose: () => void; onLike: () => void }) {
  const { addComment, showToast } = useApp();
  const [text, setText] = useState("");
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [expertOpen, setExpertOpen] = useState(false);
  const [expertComments, setExpertComments] = useState<{ id: string; user: string; text: string; likes: number }[]>([
    { id: "ec1", user: "阿榆", text: "这条建议很实用，我上次就是站位太靠中间。", likes: 6 },
  ]);
  const [expertText, setExpertText] = useState("");
  const expert = EXPERTS.find((e) => e.category === post.category) ?? EXPERTS[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    addComment(post.id, t);
    setText("");
    showToast("已留言，京友会看到");
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-background">
      <div className="relative">
        <img src={post.image} alt={post.title} className="w-full object-cover object-top" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-foreground/45 to-transparent" />
        <button
          type="button"
          onClick={onClose}
          className="absolute left-3 top-4 flex items-center gap-0.5 rounded-full bg-background/85 px-2.5 py-1.5 text-[11px] font-medium text-foreground shadow-card backdrop-blur"
        >
          <i className="ri-arrow-left-s-line text-[14px]" />
          返回
        </button>
        <button
          type="button"
          aria-label="分享"
          onClick={() => showToast("已复制分享链接，可发到微信或朋友圈")}
          className="absolute right-3 top-4 grid size-8 place-items-center rounded-full bg-background/85 text-foreground shadow-card backdrop-blur"
        >
          <i className="ri-share-forward-line text-[14px]" />
        </button>
      </div>

      <div className="px-4 pb-[92px] pt-3">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-[11px] text-primary">
            {post.author.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-foreground">{post.author}</p>
            <p className="text-[9px] text-muted-foreground">{post.time} · 来自京友分享</p>
          </div>
          <span className="ml-auto rounded-full bg-primary/10 px-2 py-[3px] text-[9px] text-primary">{post.category}</span>
        </div>

        <h1 className="font-display mt-3 text-[17px] font-semibold leading-snug text-foreground">{post.title}</h1>
        <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed text-foreground/80">{post.content}</p>

        <div className="mt-2.5 flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground" style={{ width: "fit-content" }}>
          <i className="ri-map-pin-2-line text-primary" />
          {post.location}
        </div>

        {/* 大佬建议 */}
        <button
          type="button"
          onClick={() => setExpertOpen(true)}
          className="mt-4 flex w-full items-start gap-3 rounded-card border border-primary/25 bg-primary/[0.06] p-3 text-left"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-[12px] text-primary">
            {expert.name.slice(0, 1)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <b className="text-[11px] font-medium text-foreground">{expert.name}</b>
              <span className="rounded-full bg-primary px-1.5 py-[1px] text-[8px] text-primary-foreground">大佬</span>
              <span className="ml-auto text-[9px] text-primary">点开交流</span>
            </span>
            <span className="mt-1 line-clamp-2 block text-[10px] leading-relaxed text-foreground/70">{expert.advice}</span>
            <span className="mt-1.5 flex items-center gap-3 text-[9px] text-muted-foreground">
              <span className="flex items-center gap-0.5">
                <i className="ri-heart-line" />
                {12 + post.likes / 40 | 0}
              </span>
              <span className="flex items-center gap-0.5">
                <i className="ri-chat-3-line" />
                {expertComments.length}
              </span>
            </span>
          </span>
        </button>

        {/* 评论 */}
        <div className="mt-5">
          <p className="text-[11px] font-medium text-foreground">
            京友留言 <span className="text-muted-foreground">{post.comments.length}</span>
          </p>
          <div className="mt-2 flex flex-col gap-3">
            {post.comments.length === 0 ? (
              <p className="rounded-card bg-muted px-3 py-4 text-center text-[10px] text-muted-foreground">还没有留言，说点什么吧</p>
            ) : (
              post.comments.map((c) => (
                <CommentRow key={c.id} user={c.user} text={c.text} likes={c.likes} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* 底部输入栏 */}
      <div className="fixed inset-x-0 bottom-0 z-[85] border-t border-border bg-card/95 px-3 py-2 backdrop-blur">
        <div className="flex items-center gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
            placeholder="说点什么，和京友聊聊…"
            className="h-9 min-w-0 flex-1 rounded-full border border-border bg-background px-3 text-[11px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          {text.trim() ? (
            <button type="button" onClick={send} className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-primary px-3 text-[11px] text-primary-foreground">
              发送
            </button>
          ) : (
            <>
              <button
                type="button"
                aria-label="点赞"
                onClick={() => {
                  if (!liked) onLike();
                  setLiked((v) => !v);
                }}
                className={`grid size-9 shrink-0 place-items-center rounded-full border border-border ${liked ? "text-primary" : "text-muted-foreground"}`}
              >
                <i className={`${liked ? "ri-heart-fill" : "ri-heart-line"} text-[15px]`} />
              </button>
              <button
                type="button"
                aria-label="收藏"
                onClick={() => {
                  setSaved((v) => !v);
                  showToast(saved ? "已取消收藏" : "已收藏这条分享");
                }}
                className={`grid size-9 shrink-0 place-items-center rounded-full border border-border ${saved ? "text-primary" : "text-muted-foreground"}`}
              >
                <i className={`${saved ? "ri-bookmark-fill" : "ri-bookmark-line"} text-[15px]`} />
              </button>
            </>
          )}
        </div>
      </div>

      <Sheet open={expertOpen} onClose={() => setExpertOpen(false)} title={`${expert.name} · 大佬建议`}>
        <div className="pb-1">
          <div className="flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-[13px] text-primary">{expert.name.slice(0, 1)}</span>
            <div>
              <p className="text-[12px] font-medium text-foreground">{expert.title}</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">专长 · {expert.category}</p>
            </div>
          </div>
          <p className="mt-3 rounded-card bg-muted p-3 text-[11px] leading-relaxed text-foreground/85">{expert.advice}</p>

          <p className="mt-4 text-[11px] font-medium text-foreground">交流 {expertComments.length}</p>
          <div className="mt-2 flex flex-col gap-3">
            {expertComments.map((c) => (
              <CommentRow key={c.id} user={c.user} text={c.text} likes={c.likes} />
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <input
              value={expertText}
              onChange={(e) => setExpertText(e.target.value)}
              placeholder="回复大佬…"
              className="h-9 min-w-0 flex-1 rounded-full border border-border bg-background px-3 text-[11px] focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const t = expertText.trim();
                if (!t) return;
                setExpertComments((prev) => [...prev, { id: `ec${Date.now()}`, user: "我", text: t, likes: 0 }]);
                setExpertText("");
                showToast("已回复大佬建议");
              }}
              className="flex h-9 shrink-0 items-center rounded-full bg-primary px-3 text-[11px] text-primary-foreground"
            >
              发送
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}

function CommentRow({ user, text, likes }: { user: string; text: string; likes: number }) {
  const [n, setN] = useState(likes);
  const [on, setOn] = useState(false);
  return (
    <div className="flex items-start gap-2.5">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[10px] text-foreground/70">{user.slice(0, 1)}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] text-muted-foreground">{user}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-foreground/85">{text}</p>
        <div className="mt-1 flex items-center gap-3 text-[9px] text-muted-foreground">
          <button
            type="button"
            onClick={() => {
              setOn(!on);
              setN((v) => (on ? v - 1 : v + 1));
            }}
            className={on ? "text-primary" : ""}
          >
            <i className={`${on ? "ri-heart-fill" : "ri-heart-line"} mr-0.5`} />
            {n}
          </button>
          <span className="flex items-center gap-0.5">
            <i className="ri-reply-line" />
            回复
          </span>
        </div>
      </div>
    </div>
  );
}