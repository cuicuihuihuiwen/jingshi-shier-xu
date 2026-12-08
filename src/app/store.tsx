import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MONTHS } from "@/mocks/months";
import { MONTH_PALETTES, applyPalette } from "@/app/theme";
import { POSTS } from "@/mocks/community";

export type Comment = { id: string; user: string; text: string; likes: number };
export type Post = {
  id: string;
  title: string;
  content: string;
  image: string;
  location: string;
  category: string;
  author: string;
  likes: number;
  time: string;
  comments: Comment[];
};

type AppState = {
  monthIndex: number;
  setMonthIndex: (i: number) => void;
  month: (typeof MONTHS)[number];
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  collected: number[];
  unlockMonth: (monthId: number) => void;
  checkins: string[];
  addCheckin: (spotId: string) => void;
  posts: Post[];
  addPost: (post: Post) => void;
  likePost: (id: string) => void;
  addComment: (postId: string, text: string) => void;
  toast: string;
  showToast: (text: string) => void;
  splashKey: number;
  replaySplash: () => void;
};

const AppContext = createContext<AppState>(null as unknown as AppState);

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 忽略隐私模式下的写入失败 */
  }
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [monthIndex, setMonthIndex] = useState<number>(() => {
    const saved = read<number>("jingshi.month", 0);
    return typeof saved === "number" && saved >= 0 && saved < 12 ? saved : 0;
  });
  const [favorites, setFavorites] = useState<string[]>(() => read<string[]>("jingshi.favorites", ["s22", "s32", "s25"]));
  const [collected, setCollected] = useState<number[]>(() => read<number[]>("jingshi.stamps", [1, 3, 6, 9, 11]));
  const [checkins, setCheckins] = useState<string[]>(() => read<string[]>("jingshi.checkins", ["s7", "s16", "s25", "s32", "s2"]));
  const [posts, setPosts] = useState<Post[]>(() => read<Post[]>("jingshi.posts", POSTS as Post[]));
  const [toast, setToast] = useState("");
  const [splashKey, setSplashKey] = useState(0);

  useEffect(() => {
    applyPalette(MONTH_PALETTES[monthIndex]);
    write("jingshi.month", monthIndex);
  }, [monthIndex]);

  useEffect(() => write("jingshi.favorites", favorites), [favorites]);
  useEffect(() => write("jingshi.stamps", collected), [collected]);
  useEffect(() => write("jingshi.checkins", checkins), [checkins]);
  useEffect(() => write("jingshi.posts", posts), [posts]);

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 2200);
  }, []);

  const value = useMemo<AppState>(() => {
    const month = MONTHS[monthIndex];
    return {
      monthIndex,
      setMonthIndex,
      month,
      favorites,
      isFavorite: (id: string) => favorites.includes(id),
      toggleFavorite: (id: string) =>
        setFavorites((prev) => {
          const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
          showToast(prev.includes(id) ? "已取消收藏" : "已加入收藏");
          return next;
        }),
      collected,
      unlockMonth: (monthId: number) =>
        setCollected((prev) => (prev.includes(monthId) ? prev : [...prev, monthId].sort((a, b) => a - b))),
      checkins,
      addCheckin: (spotId: string) => setCheckins((prev) => (prev.includes(spotId) ? prev : [spotId, ...prev])),
      posts,
      addPost: (post: Post) => setPosts((prev) => [post, ...prev]),
      likePost: (id: string) =>
        setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p))),
      addComment: (postId: string, text: string) =>
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: [...p.comments, { id: `c${Date.now()}`, user: "我", text, likes: 0 }] }
              : p,
          ),
        ),
      toast,
      showToast,
      splashKey,
      replaySplash: () => setSplashKey((k) => k + 1),
    };
  }, [monthIndex, favorites, collected, checkins, posts, toast, showToast, splashKey]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);