"""Drawing tools for the original Pocket river plates. No external image inputs."""

import math
import os
import random as dice
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(os.getenv("RIVER_OUT", Path(__file__).resolve().parents[2] / "public" / "river"))
ROOT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(42)


def seed(n):
    global rng
    dice.seed(n)
    rng = np.random.default_rng(n)


# Separate phone plates keep a full panoramic journey within a small decoding budget.
PHONE_WIDTH = {
    "harbours": 3945,
    "harbours-sun": 3945,
    "ridge": 2214,
    "ridge-sun": 2214,
    "luna": 332,
    "current": 875,
    "courier": 564,
    "fittings": 640,
    "channel": 1520,
    "channel-sun": 1520,
    "midnight": 1254,
    "morning": 1254,
    "shallows": 1180,
}


def save(im, name, size=None, quality=88, lossless=False):
    width = PHONE_WIDTH.get(name)
    if width:
        w, h = size or im.size
        (ROOT / "small").mkdir(exist_ok=True)
        save(im, "small/" + name, (width, round(width * h / w)), quality=min(quality, 86))
    if size and im.size != size:
        im = im.resize(size, Image.Resampling.LANCZOS)
    file = ROOT / (name + ".webp")
    im.save(file, quality=quality, method=5, lossless=lossless)
    print(file.name, im.size, file.stat().st_size, flush=True)


def bound(x):
    return np.clip(x, 0, 1)


def field(w, h, span, depth=5, fall=0.54):
    dx, dy = (span, span) if isinstance(span, (int, float)) else span
    result = np.zeros((h, w), np.float32)
    for i in range(depth):
        size = (max(2, math.ceil(h / dy)), max(2, math.ceil(w / dx)))
        coarse = rng.standard_normal(size, dtype=np.float32)
        result += (
            np.asarray(Image.fromarray(coarse).resize((w, h), Image.Resampling.BICUBIC)) * fall**i
        )
        dx *= 0.5
        dy *= 0.5
    return result


def line_noise(count, knots, octaves=6, rough=0.57):
    result = np.zeros(count)
    for i in range(octaves):
        n = max(3, round(knots * 2**i))
        result += (
            np.interp(np.linspace(0, n - 1, count), np.arange(n), rng.normal(size=n)) * rough**i
        )
    return result


def array(c):
    return np.array(c, dtype=np.float32)


def shade(a, b, t):
    return tuple(round(i + (j - i) * t) for i, j in zip(a, b))


def tint(c, value):
    return tuple(int(np.clip(x + value, 0, 255)) for x in c)


def mix(c1, c2, amount):
    return c1 + (c2 - c1) * amount[..., None]


def raster(data, alpha=None):
    if alpha is not None:
        data = np.dstack((data, alpha * 255))
    return Image.fromarray(np.clip(data + 0.5, 0, 255).astype(np.uint8))


def terrace(points, start, end, noise=0, step=1):
    xs = np.arange(start, end + step, step)
    ys = np.interp(xs, *zip(*points))
    if noise:
        ys += line_noise(len(xs), len(points) * 3) * noise
    return xs, ys


class Paper:
    def __init__(self, w, h, dpi=3, origin=(0, 0), fill=None):
        self.dpi = dpi
        self.left, self.top = origin
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (round(w * dpi), round(h * dpi)), fill)
        self.draw = ImageDraw.Draw(self.im)
        self.lights = []

    def pt(self, x, y):
        return round((x - self.left) * self.dpi), round((y - self.top) * self.dpi)

    def shape(self, points, c):
        self.draw.polygon([self.pt(*p) for p in points], fill=c)

    def stroke(self, points, c, w=1):
        self.draw.line(
            [self.pt(*p) for p in points], fill=c, width=max(1, round(w * self.dpi)), joint="curve"
        )

    def edge(self, x1, y1, x2, y2, c, w=1):
        self.stroke([(x1, y1), (x2, y2)], c, w)

    def rect(self, x, y, x2, y2, c):
        self.draw.rectangle(
            [self.pt(min(x, x2), min(y, y2)), self.pt(max(x, x2), max(y, y2))], fill=c
        )

    def oval(self, x, y, r, s, c, outline=None, w=1):
        self.draw.ellipse(
            [self.pt(x - r, y - s), self.pt(x + r, y + s)],
            fill=c,
            outline=outline,
            width=max(1, round(w * self.dpi)),
        )

    def curve(self, pts, c, w=1):
        self.stroke(bezier(pts), c, w)

    def light(self, x, y, r=8, strength=120, colour=(255, 151, 51)):
        self.lights.append((x, y, r, strength, colour))

    def bloom(self):
        cache = {}
        for x, y, r, level, colour in self.lights:
            # Warm radial falloff around an actual source of light.
            radius = max(1, round(self.dpi * r))
            key = (radius, level, colour)
            if key not in cache:
                q = np.linspace(-1, 1, radius * 2 + 1, dtype=np.float32)
                sq = q[:, None] ** 2 + q[None, :] ** 2
                a = (0.6 * np.exp(-6 * sq) + 0.4 * np.exp(-26 * sq)) * level
                stamp = Image.new("RGBA", (2 * radius + 1, 2 * radius + 1), colour)
                stamp.putalpha(Image.fromarray(np.minimum(255, a).astype(np.uint8)))
                cache[key] = stamp
            i, j = self.pt(x, y)
            self.im.alpha_composite(cache[key], (i - radius, j - radius))
        self.lights.clear()
        return self.im


def bezier(points, n=32):
    # Quadratic and cubic strokes for hulls, rigging and arches.
    m = len(points) - 1
    return [
        (
            sum(math.comb(m, i) * (1 - t) ** (m - i) * t**i * p[0] for i, p in enumerate(points)),
            sum(math.comb(m, i) * (1 - t) ** (m - i) * t**i * p[1] for i, p in enumerate(points)),
        )
        for t in (j / n for j in range(n + 1))
    ]


def pine(p, x, y, h, c, lean=0):
    t = dice.uniform(0.092, 0.22)
    tip = x + lean * h
    p.edge(x, y, tip, y - h, c, h * 0.023)
    for k in range(2):
        s = (-1) ** k
        outline = [(x, y - h * 0.11), (tip, y - h)]
        for i in range(max(4, int(h * 0.27))):
            a = (i + 1) / max(4, int(h * 0.27))
            dx = h * t * a**0.8 * s * dice.uniform(0.63, 1.14)
            start = tip - lean * a * h
            by = y - h + a * h * 0.78
            outline.extend(
                [
                    (start + dx * 0.27, by - h * 0.083),
                    (start + dx, by + abs(dx) * 0.46),
                    (start + dx * 0.47, by + abs(dx) * 0.32),
                ]
            )
        outline.append((x, y - h * 0.11))
        p.shape(outline, c)


def grain(im, strength=2.3):
    a = np.asarray(im).copy()
    y, x = a.shape[:2]
    for top in range(0, y, 150):
        strip = a[top : top + 150, :, :3]
        paint = rng.normal(0, strength, strip.shape[:2]).astype("f")
        strip[:] = np.clip(strip + paint[..., None], 0, 255)
    return Image.fromarray(a)


def daylight(im):
    # Coloured paper under the shadows, chalk on the stone and a warm sky.
    lut = []
    for stops in (
        (18, 40, 82, 145, 204, 238, 255),
        (29, 60, 106, 158, 202, 226, 250),
        (38, 76, 126, 180, 214, 223, 246),
    ):
        lut.extend(
            round(v) for v in np.interp(np.arange(256), [0, 16, 33, 66, 125, 179, 255], stops)
        )
    lit = im.convert("RGB").point(lut)
    if im.mode == "RGBA":
        lit.putalpha(im.getchannel("A"))
    return lit
