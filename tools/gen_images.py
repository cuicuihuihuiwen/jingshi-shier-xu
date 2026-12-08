"""Generate offline artwork for the app (replaces readdy.ai placeholder photos).

Minimal seasonal landscape: layered ridges fading into haze, warm light source,
film grain and vignette, tinted by the month palette of the spot.
Deterministic per `seq` so rebuilds are stable.
"""
import hashlib
import math
import re
from pathlib import Path
from urllib.parse import unquote

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(r"E:\project-16629524")
SRC = ROOT / "src"
OUT = ROOT / "public" / "img"
OUT.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------- palettes
theme_txt = (SRC / "app" / "theme.ts").read_text(encoding="utf-8")
PALETTES = []
for m in re.finditer(r"P\(([^)]*)\)", theme_txt):
    vals = re.findall(r'"(\d+ \d+ \d+)"', m.group(1))
    if len(vals) == 8:
        PALETTES.append([tuple(int(v) for v in s.split()) for s in vals])
assert len(PALETTES) == 12, len(PALETTES)

WHITE = np.array([255.0, 252.0, 247.0])


def hx(t):
    return np.array(t, dtype=np.float64)


def mix(a, b, k):
    return hx(a) * (1 - k) + hx(b) * k


def hashseed(text):
    return int(hashlib.sha256(text.encode()).hexdigest()[:8], 16)


ACCENTS = [
    (r"snow|winter|ice|frost", (232, 240, 248)),
    (r"lantern|temple fair|chinese new year|red", (222, 120, 88)),
    (r"cherry|blossom|peach|plum", (243, 198, 208)),
    (r"willow|lake|water|bridge|pond", (188, 216, 208)),
    (r"locust|hutong|alley|courtyard|brick", (208, 196, 168)),
    (r"lotus|green", (168, 198, 160)),
    (r"ginkgo|golden|autumn|maple", (236, 190, 110)),
    (r"sunset|dusk|evening", (238, 168, 120)),
    (r"cypress|pine|mountain|temple|bell", (146, 164, 148)),
]


def accent_for(text):
    low = text.lower()
    for pat, col in ACCENTS:
        if re.search(pat, low):
            return hx(col)
    return None


def ridge_alpha(w, h, seed, base_y, amp, soft, rng):
    xs = np.arange(w)
    prof = np.zeros(w)
    for k, freq in enumerate((0.9, 2.1, 4.3, 8.7)):
        prof += amp * (0.55 ** k) * np.sin(2 * math.pi * freq * xs / w + rng.uniform(0, 6.28))
    line = base_y + prof
    yy = np.arange(h)[:, None]
    return (1.0 / (1.0 + np.exp(-(yy - line[None, :]) / soft)))[:, :, None]


def render(w, h, seed, pal, accent):
    rng = np.random.default_rng(seed)
    primary, bg, card, muted, muted_fg, border, fg, deep = [hx(c) for c in pal]

    X, Y = np.meshgrid(np.arange(w), np.arange(h))
    yy = np.arange(h)[:, None, None] / h

    # --- sky: pale top -> tinted horizon
    top = mix(card, WHITE, 0.62)
    horizon = mix(bg, primary, 0.28)
    img = top.reshape(1, 1, 3) * (1 - yy ** 1.6) + horizon.reshape(1, 1, 3) * (yy ** 1.6)

    # --- low sun / light source
    gx, gy = rng.uniform(0.24, 0.76) * w, rng.uniform(0.26, 0.46) * h
    d = np.sqrt(((X - gx) / (w * 0.55)) ** 2 + ((Y - gy) / (h * 0.55)) ** 2)
    glow = np.exp(-(d ** 2) * 3.0)[:, :, None]
    sun = mix((255, 252, 246), accent if accent is not None else (255, 240, 220), 0.30)
    img = img + (sun - img) * (glow * 0.55)

    # --- distant ridges, far -> near, blending into haze
    layers = [
        (0.52, 0.030, mix(horizon, primary, 0.55), 1.6, 0.50),
        (0.63, 0.038, mix(primary, deep, 0.40), 2.2, 0.66),
        (0.76, 0.045, mix(deep, fg, 0.18), 2.8, 0.82),
        (0.88, 0.030, mix(fg, (0, 0, 0), 0.20), 3.0, 0.90),
    ]
    if accent is not None:
        layers[2] = (0.76, 0.045, mix(mix(accent, deep, 0.55), fg, 0.18), 2.8, 0.82)

    for i, (by, amp, col, soft, op) in enumerate(layers):
        a = ridge_alpha(w, h, seed + i * 7, by * h, amp * h, soft, rng)
        img = img * (1 - op * a) + col.reshape(1, 1, 3) * (op * a)
        # thin fog lying on the ridge line
        fog = np.exp(-(((yy[:, :, 0] - by)) / 0.035) ** 2)[:, :, None]
        img = img + (mix(WHITE, horizon, 0.35) - img) * (fog * 0.30)

    # --- foreground shading + vignette + grain
    fore = np.clip((yy[:, :, 0] - 0.9) / 0.1, 0, 1)[:, :, None]
    img = img * (1 - 0.22 * fore)

    vx = (X - w / 2) / (w / 2)
    vy = (Y - h / 2) / (h / 2)
    vig = np.clip(1 - 0.30 * (vx ** 2 + vy ** 2) ** 1.15, 0.45, 1)[:, :, None]
    img = img * vig

    img = img + rng.normal(0, 3.4, (h, w, 1))
    img = np.clip(img, 0, 255)
    return Image.fromarray(img.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))


PAL_BY_MONTH = {i + 1: p for i, p in enumerate(PALETTES)}

jobs = {}
for f in (SRC / "mocks").glob("*.ts"):
    t = f.read_text(encoding="utf-8")
    for m in re.finditer(r'image:\s*\n?\s*"(https://readdy\.ai/api/search-image\?[^"]+)"', t):
        url = m.group(1)
        q = re.search(r"seq=([a-z0-9-]+)", url)
        if not q:
            continue
        seq = q.group(1)
        w = int(re.search(r"width=(\d+)", url).group(1))
        h = int(re.search(r"height=(\d+)", url).group(1))
        query = re.search(r"query=([^&]+)", url)
        text = unquote(query.group(1)).replace("+", " ") if query else ""
        jobs[seq] = (w, h, text)

print(f"{len(jobs)} images to render")

for seq, (w, h, text) in sorted(jobs.items()):
    m = re.search(r"-(\d+)$", seq)
    month = ((int(m.group(1)) - 1) % 12) + 1 if m else 1
    img = render(w, h, hashseed(seq), PAL_BY_MONTH[month], accent_for(text))
    img.save(OUT / f"{seq}.jpg", quality=88, optimize=True)

print("done ->", OUT)
