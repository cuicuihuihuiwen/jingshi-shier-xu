// 十二时令配色：每个月一套色阶，切换月份时整站底色、卡片、主色一起变化。
// 值都是 "r g b" 三段数字，供 tailwind 的 rgb(var(--f-xxx) / <alpha-value>) 使用。

export type Palette = {
  primary: string;
  primaryFg: string;
  bg: string;
  card: string;
  muted: string;
  mutedFg: string;
  border: string;
  fg: string;
  deep: string;
};

const P = (
  primary: string,
  bg: string,
  card: string,
  muted: string,
  mutedFg: string,
  border: string,
  fg: string,
  deep: string,
): Palette => ({ primary, primaryFg: "255 255 255", bg, card, muted, mutedFg, border, fg, deep });

export const MONTH_PALETTES: Palette[] = [
  P("122 138 152", "248 249 250", "255 255 255", "238 241 243", "116 126 136", "226 231 235", "32 38 44", "62 74 84"),
  P("138 90 59", "250 245 240", "255 252 249", "243 234 226", "124 106 92", "233 221 209", "44 35 29", "72 47 31"),
  P("217 139 164", "253 246 248", "255 252 253", "250 236 241", "140 112 122", "244 223 231", "48 33 39", "150 74 98"),
  P("94 158 143", "245 250 248", "253 255 254", "233 244 240", "104 128 120", "216 235 229", "28 44 40", "42 92 82"),
  P("127 168 85", "248 251 244", "253 255 250", "237 246 228", "112 128 96", "223 236 210", "34 44 28", "70 96 46"),
  P("78 154 168", "245 250 251", "252 255 255", "232 244 247", "100 126 132", "214 234 239", "26 42 46", "34 86 96"),
  P("62 122 85", "245 250 246", "252 255 253", "232 243 235", "96 124 106", "214 233 219", "26 42 32", "30 72 48"),
  P("210 112 60", "253 247 242", "255 252 249", "251 238 229", "136 108 92", "243 224 210", "46 34 28", "128 58 24"),
  P("110 155 199", "246 250 253", "253 255 255", "234 244 251", "108 126 146", "216 232 245", "28 38 50", "48 82 116"),
  P("181 67 47", "252 246 244", "255 251 250", "250 236 232", "138 102 92", "242 221 216", "46 30 26", "110 38 28"),
  P("199 154 61", "252 250 243", "255 254 248", "248 242 225", "132 118 84", "238 229 205", "44 38 26", "122 92 32"),
  P("74 110 119", "246 250 251", "253 255 255", "233 241 243", "104 124 128", "216 230 233", "28 38 40", "36 68 76"),
];

/** 把某个月的配色写到 documentElement 上，固定顶栏、底部导航、弹层都会跟着变 */
export function applyPalette(p: Palette) {
  const root = document.documentElement;
  root.style.setProperty("--f-primary", p.primary);
  root.style.setProperty("--f-primary-fg", p.primaryFg);
  root.style.setProperty("--f-bg", p.bg);
  root.style.setProperty("--f-card", p.card);
  root.style.setProperty("--f-muted", p.muted);
  root.style.setProperty("--f-muted-fg", p.mutedFg);
  root.style.setProperty("--f-border", p.border);
  root.style.setProperty("--f-fg", p.fg);
  root.style.setProperty("--f-deep", p.deep);
}

export const paletteAlpha = (token: string, alpha: number) => `rgb(var(${token}) / ${alpha})`;