"""The courier's clinker-built hull, signal lanterns, cordage and hand-sewn sails."""

from math import pi, sin
from random import choice

import numpy as np
import paint
from banks import BANNER, DEEP, EDGE, FLAME, LAMP, TIN, UMBER
from paint import Paper, bezier, grain, save, seed

BLACK = (4, 9, 16)
GILT = (233, 173, 88)
BRASS = (159, 103, 50)
GLOW = (254, 226, 154)
BROWN = (69, 46, 34)
BLUE = (22, 51, 75)
IVORY = (227, 222, 193)


def lantern(p, x, y, s=1):
    p.rect(x - 4 * s, y - 9 * s, x + 4 * s, y + 8 * s, BLACK)
    p.rect(x - 3 * s, y - 7 * s, x + 3 * s, y + 5 * s, (255, 239, 171))
    p.shape([(x - 6 * s, y - 8 * s), (x, y - 13 * s), (x + 6 * s, y - 8 * s)], BROWN)
    p.edge(x - 6 * s, y - 8 * s, x + 6 * s, y - 8 * s, BRASS, s)
    p.edge(x, y - 7 * s, x, y + 5 * s, (212, 145, 72), 0.87 * s)
    p.light(x, y, 50 * s, 104)
    p.light(x, y, 23 * s, 187)
    p.light(x, y, 12 * s, 156, (255, 225, 129))


def sail(p, leech, luff, sheen, pattern, main=False):
    a = bezier(leech, 256)
    b = bezier(luff, 256)
    coords = np.array([a, b])
    left, top = np.min(coords, axis=(0, 1))
    right, end = np.max(coords, axis=(0, 1))
    l, t = p.pt(left - 2, top - 5)
    r, e = p.pt(right + 3, end + 6)
    w, h = r - l, e - t
    mask = Paper(w / p.dpi, h / p.dpi, p.dpi, (left - 2, top - 5))
    mask.shape(a + list(reversed(b)), IVORY)
    fabric = paint.field(w, h, (23, 46), 5, 0.51)
    x, y = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h))
    drape = x + 0.12 * np.sin(y * pi * 1.04)
    seams = abs((drape * 9.0) % 1 - 0.5)
    value = sin(sheen) * 0.19 + np.sin(drape * 2.7) * 0.29 + 0.27
    value += np.sin(y * 17 + x * 4) * 0.06 + np.sin(drape * 55) * 0.03 + fabric * 0.038
    value -= 0.26 * (seams > 0.487) + 0.15 * (1 - y) ** 3
    if main:
        value += np.exp(-22 * ((x - 0.51) ** 2 + (y - 0.94) ** 2)) * 0.65
        value += np.exp(-18 * ((x - 0.91) ** 2 + (y - 0.12) ** 2)) * 0.27
    rgb = paint.mix(paint.array(pattern[0]), paint.array(pattern[1]), value)
    cloth = paint.raster(rgb)
    cloth.putalpha(mask.im.getchannel("A"))
    p.im.alpha_composite(cloth, (l, t))
    p.stroke(a, BRASS, 1.3)
    p.stroke(b, GILT, 1.55)
    p.stroke([(x + 3, y + 1) for x, y in a], GLOW, 0.88)
    p.edge(*a[0], *b[0], BLACK, 1)
    p.edge(*a[-1], *b[-1], BLACK, 1.8)
    p.edge(a[-1][0], a[-1][1] - 2, b[-1][0], b[-1][1] - 2, GILT, 2.2)
    if main:
        # Crown motif, inked through the weave down the centre of the mainsail.
        x0, y0 = 120, 177

        def stamp(pts, colour):
            p.shape([(x0 + x - y * 0.085, y0 + y - x * 0.11) for x, y in pts], colour)

        stamp([(-34, -17), (-15, -4), (0, -26), (15, -4), (34, -17), (24, 15), (-24, 15)], BLUE)
        stamp([(-24, 18), (24, 18), (22, 22), (-22, 22)], BLUE)
        for dx, dy in [(-34, -17), (0, -26), (34, -17)]:
            p.oval(x0 + dx - dy * 0.085, y0 + dy - dx * 0.11, 3.8, 3.8, BLUE)
        stamp([(-4, 3), (0, -4), (4, 3), (0, 10)], GLOW)
        for dx, dy in [(-21, -47), (33, -43), (10, 46)]:
            p.oval(x0 + dx, y0 + dy, 1.55, 1.55, BRASS)


def sails(p):
    # A lit parchment sail, a blue storm jib and the thin leading staysail.
    p.edge(63, 89, 217, 58, BLACK, 4)
    p.edge(62, 88, 214, 56, GILT, 1.1)
    sail(
        p,
        [(83, 87), (118, 126), (57, 188), (30, 251)],
        [(201, 64), (211, 134), (172, 184), (197, 236)],
        0.8,
        [(68, 86, 103), (255, 241, 207)],
        True,
    )
    p.edge(26, 252, 205, 237, BLACK, 4)
    p.edge(26, 252, 208, 235, BRASS, 1.77)
    sail(
        p,
        [(217, 80), (234, 154), (221, 209), (217, 254)],
        [(217, 80), (249, 167), (265, 207), (319, 241)],
        -0.6,
        [(18, 37, 52), (105, 162, 183)],
    )
    sail(
        p,
        [(258, 116), (300, 190), (329, 234), (342, 248)],
        [(258, 116), (291, 164), (330, 217), (367, 239)],
        -0.9,
        [(90, 102, 107), (244, 207, 147)],
    )


def courier():
    seed(29066)
    p = Paper(470, 364, 4, origin=(-30, 0))
    for x1, y1, x2, y2 in [
        (208, 30, 29, 312),
        (208, 35, 391, 260),
        (206, 36, 77, 298),
        (208, 24, 128, 302),
        (208, 66, 302, 299),
        (207, 45, 359, 280),
        (210, 62, 56, 248),
        (343, 267, 125, 236),
    ]:
        p.edge(x1, y1, x2, y2, BLACK, 1.47)
        p.edge(x1 - 0.65, y1, x2 - 0.65, y2, EDGE, 0.36)
    # Main mast and long streaming royal ensign.
    p.shape([(201, 316), (206, 17), (211, 17), (215, 316)], BROWN)
    p.edge(206, 18, 202, 313, GILT, 1.5)
    p.edge(210, 18, 215, 313, BLACK, 2.1)
    p.oval(208, 16, 3.4, 4, GLOW)
    flag = bezier([(206, 21), (172, 7), (156, 40), (107, 24)])
    bot = bezier([(206, 42), (160, 28), (162, 50), (107, 24)])
    p.shape(flag + bot[::-1], (161, 52, 36))
    p.stroke(flag, GILT, 1.5)
    p.stroke(bot, (78, 33, 26), 1.0)
    p.edge(168, 31, 121, 39, BANNER, 1.15)
    p.edge(178, 26, 126, 33, BANNER, 1.45)
    p.oval(192, 30, 2.55, 2.55, GLOW)
    for y in [65, 246, 284]:
        for j in range(4):
            p.edge(202, y + 2 * j, 214, y + 2 * j, BRASS if j % 2 else DEEP, 2.3)
    sails(p)
    p.edge(220, 249, 210, 270, UMBER, 1.8)
    for n in range(12):
        y = 105 + n * 12
        p.edge(209, y, 219 + n * 0.26, y + 1, BROWN, 0.96)
    p.curve([(48, 261), (176, 304), (357, 234)], BLACK, 1.8)
    for i, point in enumerate(bezier([(48, 261), (176, 304), (357, 234)], 20)):
        if i % 2 == 1:
            p.oval(*point, 1.45, 1.55, GLOW)
            p.light(*point, 9, 115)
    # Windows in the captain's cabin.
    p.rect(58, 274, 154, 310, UMBER)
    p.rect(66, 277, 137, 311, (126, 69, 34))
    for j in range(5):
        x = 69 + j * 14
        p.rect(x, 279, x + 10, 298, choice([GLOW, LAMP, FLAME]))
        p.edge(x, 285, x + 10, 285, BROWN, 1.41)
        p.edge(x + 5, 279, x + 5, 298, BROWN, 1.35)
        p.light(x + 5, 288, 25, 76)
    p.shape([(46, 274), (66, 257), (145, 257), (164, 276)], DEEP)
    p.shape([(46, 274), (66, 257), (87, 273)], BLUE)
    p.edge(45, 274, 164, 276, GILT, 1.77)
    p.edge(65, 257, 148, 257, TIN, 1.3)
    p.rect(49, 281, 55, 306, BLACK)
    # A cargo of eight gilded cards strapped into a chest.
    for j in range(8):
        x = 217 + j * 7.9
        y = 272 + abs(4 - j) * 2.2
        p.shape([(x, y), (x + 9, y - 0.86), (x + 11, y + 22), (x + 1, y + 22)], BLUE)
        p.stroke([(x + 1, y + 17), (x, y), (x + 9, y - 1), (x + 11, y + 18)], GLOW, 1.26)
    p.rect(214, 294, 290, 319, BROWN)
    for x in (216, 226, 252, 276):
        p.edge(x, 292, x, 313, BRASS, 2.8)
    p.edge(215, 294, 290, 294, GILT, 1.43)
    p.rect(246, 297, 256, 302, GLOW)
    p.edge(327, 285, 394, 249, UMBER, 4.4)
    p.edge(328, 284, 394, 248, GILT, 1.32)
    p.edge(346, 308, 394, 250, BLACK, 1.43)
    # Gilded rail, curved sheer and lines of individually pinned timber.
    rail = bezier([(17, 286), (154, 320), (315, 318), (374, 271)], 90)
    keel = bezier([(17, 286), (82, 393), (309, 398), (374, 271)], 90)
    p.shape(rail + keel[::-1], BLACK)
    for i in range(1, 11):
        t = i / 11
        s = [(a + (c - a) * t, b + (d - b) * t) for (a, b), (c, d) in zip(rail, keel)]
        p.stroke(s, choice([BROWN, UMBER, (53, 42, 37), BLUE]), 3.59)
        p.stroke(s, BRASS if i in (2, 7) else DEEP, 0.98)
        for xx, yy in s[3:-3:5]:
            p.oval(xx, yy, 0.6, 0.6, choice([GILT, BRASS, UMBER]))
    for x, y in rail[2:-2:6]:
        p.edge(x, y - 14, x, y, GILT, 1.74)
    p.stroke([(x, y - 13) for x, y in rail], BROWN, 2.5)
    p.stroke([(x, y - 14) for x, y in rail], GILT, 0.84)
    p.stroke(rail, GILT, 4)
    p.stroke([(x, y - 1) for x, y in rail], FLAME, 1.1)
    for x, y in rail[11:-9:8]:
        p.oval(x, y + 13, 5.5, 5.3, DEEP, BRASS, 1.25)
        p.oval(x, y + 13, 2.75, 2.8, GLOW)
        p.light(x, y + 13, 14, 144)
    p.stroke([(16, 289), (28, 313), (11, 323), (9, 349)], BLACK, 5.4)
    p.stroke([(16, 289), (28, 313), (11, 323), (9, 349)], BRASS, 1.63)
    for x, y, s in [(35, 260, 1.18), (176, 268, 0.93), (346, 249, 1.35)]:
        p.edge(x + 8, y + 40, x + 8, y - 18, BLACK, 3)
        p.edge(x - 2, y - 17, x + 11, y - 17, GILT, 1.5)
        p.edge(x, y - 17, x, y - 9, DEEP, 0.91)
        lantern(p, x, y, s)
    p.rect(0, 350, 410, 364, (0, 0, 0, 0))
    im = grain(p.bloom().crop((0, 0, 1880, 1400)), 2.0)
    save(im, "courier", (940, 700), quality=91)


if __name__ == "__main__":
    courier()
