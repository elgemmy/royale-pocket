"""The king's harbour, the high aqueduct and an island beacon. Water meets the bank at y=520."""

from math import cos, pi, sin
from random import choice, randint
from random import random as chance
from random import uniform as U

import numpy as np
from paint import (
    Paper,
    daylight,
    grain,
    pine,
    save,
    seed,
    shade,
    terrace,
    tint,
)

W = 5260
H = 520
UMBER = (18, 23, 30)
DEEP = (8, 15, 23)
SLATE = (29, 42, 55)
STONE = (51, 65, 79)
EDGE = (102, 124, 138)
TIN = (129, 152, 162)
LAMP = (255, 190, 102)
WARM = (235, 143, 58)
FLAME = (255, 233, 174)
BANNER = (120, 48, 31)


def flame(p, x, y, w=1, r=9):
    p.oval(x, y, w * 0.55, w * 0.73, FLAME)
    p.light(x, y, r, choice([116, 153, 191]))


def wall(p, x, y, w, h, c, roundness=0.4):
    # A lit edge, four mullions and short courses of irregular ashlar.
    p.rect(x, y, x + w, y + h, c)
    lit = shade(c, EDGE, roundness)
    p.rect(x, y, x + w * 0.31, y + h, lit)
    p.rect(x + w * 0.32, y, x + w * 0.55, y + h, shade(c, lit, 0.45))
    p.rect(x + w * 0.75, y, x + w, y + h, shade(c, DEEP, 0.38))
    p.edge(x, y, x, y + h, shade(lit, TIN, 0.7), 0.67)
    p.edge(x + w, y, x + w, y + h, DEEP, 0.74)
    for _ in range(round(w * h / 27)):
        dx = U(0.3, w - 0.5)
        tone = lit if dx < w * 0.31 else c
        dy = U(1, h)
        p.edge(
            x + dx,
            y + dy,
            x + max(0, dx - U(1, w * 0.15)),
            y + dy,
            tint(tone, U(-13, 15)),
            U(0.2, 1.26),
        )


def sash(p, x, y, w, h, lit=True):
    p.rect(x - w * 0.5 - 0.85, y - 0.55, x + w * 0.5 + 0.7, y + h + 1, DEEP)
    p.shape([(x - w * 0.5 - 1, y), (x, y - w - 0.35), (x + w * 0.5 + 1, y)], DEEP)
    if lit:
        col = choice([FLAME, LAMP, LAMP, WARM, (255, 213, 131)])
        p.rect(x - w * 0.5, y, x + w * 0.5, y + h, col)
        p.shape([(x - w * 0.5, y), (x, y - w * 0.62), (x + w * 0.5, y)], col)
        if w >= 3.3:
            p.edge(x, y, x, y + h, UMBER, 0.56)
            p.edge(x - w * 0.55, y + h * 0.33, x + w * 0.55, y + h * 0.33, UMBER, 0.62)
        if w > 1.3:
            p.light(x, y + h * 0.55, round(w * 3) + 4, choice([62, 89, 113]))
    p.edge(x - w * 0.64 - 0.65, y + h + 1, x + w * 0.64 + 0.65, y + h + 1, STONE, 0.64)


def pennant(p, x, y, h):
    p.edge(x, y, x, y - h, DEEP, 0.87)
    p.edge(x - 0.51, y, x - 0.51, y - h, EDGE, 0.36)
    p.oval(x, y - h - 0.7, 1.05, 1.16, LAMP)
    x0 = x
    y0 = y - h + 1
    wave = []
    for i in range(28):
        t = i / 27
        wave.append((x0 - t * h * 1.52, y0 + h * 0.29 * t + h * 0.088 * sin(t * 8)))
    p.shape(
        wave
        + [
            (xx, yy + h * (0.48 - 0.42 * i / 27)) for i, (xx, yy) in reversed(list(enumerate(wave)))
        ],
        BANNER,
    )
    p.stroke(wave, (220, 135, 73), 0.56)


def steeple(p, x, y, w, h, col=DEEP):
    # Curved hips and reflected moonlight on standing seams.
    l = x - w * 0.59
    r = x + w * 0.59
    tip = y - h
    p.shape(
        [(l, y), (l + w * 0.144, y - h * 0.20), (x, tip), (r - w * 0.14, y - h * 0.20), (r, y)], col
    )
    p.shape(
        [
            (l, y),
            (l + w * 0.14, y - h * 0.20),
            (x, tip),
            (x - w * 0.135, y - h * 0.16),
            (x - w * 0.185, y),
        ],
        SLATE,
    )
    p.edge(l, y, x, tip, EDGE, 0.55)
    for j in [-0.5, -0.31, -0.13, 0.14, 0.36]:
        p.stroke(
            [(x, tip), (x + w * j * 0.75, y - h * 0.19), (x + w * j, y)],
            shade(col, EDGE, 0.25),
            0.58,
        )
    p.edge(l, y, r, y, DEEP, 1.6)
    p.edge(l, y + 0.86, r, y + 0.86, STONE, 0.5)
    p.edge(x, tip, x, tip - h * 0.11, DEEP, 0.81)
    p.oval(x, tip - h * 0.086, 0.97, 0.86, (188, 155, 105))


def keep(p, x, y, w, h, roof, flag=0, c=SLATE, rows=3):
    left = x - w / 2
    top = y - h
    wall(p, left, top, w, h, c, U(0.21, 0.49))
    belt = max(1, w * 0.052)
    for z in [top + 2, top + h * 0.29, y - h * 0.08]:
        p.rect(left - belt, z, x + w / 2 + belt, z + belt + 0.9, DEEP)
        p.edge(left - belt, z, x + w / 2 + belt, z, shade(EDGE, STONE, 0.47), belt * 0.52)
    inner = int(w / 10) + 1
    for j in range(rows):
        offset = top + min(9, w * 0.22) + j * (h * 0.73 / rows)
        for k in range(inner):
            xx = x + (k - (inner - 1) * 0.5) * w * 0.77 / inner
            tall = min(w * 0.24, h / rows * 0.48) * U(0.83, 1.10)
            sash(p, xx, offset, min(2.35, w * 0.089), tall, chance() < (0.68 if j == 0 else 0.39))
    # Overhanging machicolations.
    p.rect(left - w * 0.055, top - 5, x + w * 0.55, top + 2, shade(c, DEEP, 0.25))
    for j in range(max(4, int(w * 0.23))):
        xx = left - w * 0.05 + (j + 0.1) * w * 1.065 / max(4, int(w * 0.23))
        p.rect(xx, top - 1.6, xx + w * 0.054, top + 4, c)
        p.edge(xx, top - 1.6, xx, top + 4, EDGE, 0.46)
    if roof:
        steeple(p, x, top - 4, w, roof)
        if flag:
            pennant(p, x, top - roof - 5, flag)
    else:
        step = max(2.6, w * 0.117)
        for xx in np.arange(left - w * 0.06, x + w * 0.51, step):
            p.rect(xx, top - step * 0.86 - 4, xx + step * 0.57, top - 4, c)
            p.edge(xx, top - step * 0.86 - 4, xx + step * 0.57, top - step * 0.86 - 4, EDGE, 0.55)
        if flag:
            pennant(p, x, top - 4, flag)


def hall(p, x, y, w, h, depth=0, lit=0.54):
    c = shade(UMBER, STONE, depth)
    roof = shade(DEEP, SLATE, depth)
    l, r = x - w / 2, x + w / 2
    t = y - h
    p.rect(l, t, r, y, c)
    p.rect(l, t, x - w * 0.21, y, shade(c, EDGE, 0.22))
    p.shape(
        [(l - 2, t), (l + w * 0.14, t - h * 0.48), (r - w * 0.19, t - h * 0.48), (r + 2, t)], roof
    )
    p.shape([(l - 2, t), (l + w * 0.14, t - h * 0.48), (l + w * 0.37, t)], c)
    p.edge(l + w * 0.14, t - h * 0.48, r - w * 0.19, t - h * 0.48, EDGE, 0.8)
    p.edge(l - 2, t, l + w * 0.14, t - h * 0.48, TIN, 0.6)
    p.edge(l + w * 0.14, t - h * 0.48, l + w * 0.37, t + 1, DEEP, 0.7)
    p.edge(l - 1.6, t + 0.6, r + 2, t + 0.6, shade(DEEP, STONE, depth), 1.2)
    if w >= 15:
        p.rect(x + w * 0.19, t - h * 0.64, x + w * 0.26, t - h * 0.30, c)
    if w > 34:
        for i in range(2):
            xx = x + w * (i * 0.24 - 0.1)
            p.rect(xx, t - h * 0.32, xx + 4, t - h * 0.18, c)
            p.shape([(xx - 1, t - h * 0.32), (xx + 2, t - h * 0.42), (xx + 5, t - h * 0.32)], DEEP)
            p.edge(xx + 2, t - h * 0.32, xx + 2, t - h * 0.24, WARM, 1.3)
    count = max(1, round(w / 6))
    for row in range(max(1, round(h / 10))):
        for i in range(count):
            xx = l + (i + 0.5) * w / count
            yy = t + 1.6 + row * 10
            if yy >= y - 1:
                continue
            if chance() < lit:
                p.rect(
                    xx,
                    yy,
                    xx + min(2, w / 12),
                    yy + min(3.9, h * 0.44),
                    choice([LAMP, WARM, FLAME, (218, 137, 69)]),
                )
                if chance() < 0.27:
                    p.light(xx, yy, 5, 85)
            else:
                p.edge(xx, yy, xx, yy + min(4, h * 0.3), DEEP, 1.2)


def rampart(p, x, y, n, w, h):
    p.rect(x, y, x + w * n, y + h, SLATE)
    for i in range(n):
        xx = x + i * w
        p.rect(xx, y, xx + w * 0.22, y + h, STONE)
        p.rect(xx + w * 0.61, y, xx + w * 0.98, y + h, UMBER)
        p.rect(xx, y - h * 0.1, xx + w * 0.41, y, STONE)
        p.edge(xx, y - h * 0.1, xx + w * 0.41, y - h * 0.1, TIN, 0.6)
        p.edge(xx, y, xx + w, y, DEEP, 0.82)
        if i % 2 == 1:
            sash(p, xx + w * 0.45, y + 4, 1.2, 5, chance() < 0.7)


def cliff(p, pts, bottom, colour, trees=0, rough=4, tree_height=38):
    start, end = pts[0][0], pts[-1][0]
    xs, ys = terrace(pts, start, end, rough, 0.9)
    p.shape(list(zip(xs, ys)) + [(end, bottom), (start, bottom)], colour)
    # Fracture the headland into overlapping shaded planes, with thin accents along the lip.
    for index in range(len(xs) - 2):
        x, y = xs[index], ys[index]
        dy = bottom - y
        if dy < 1:
            continue
        stride = U(1, 10)
        value = U(-8, 6) + (19 if index % 23 == 1 else 0)
        cur = tint(colour, value)
        length = dy * U(0.22, 1.0)
        delta = U(-0.19, 0.13) * length
        p.shape(
            [
                (x, y),
                (x + stride * 0.61, y + U(0.1, 6)),
                (x + delta + stride * 0.31, y + length * 0.74),
                (x + delta, y + length),
            ],
            cur,
        )
        for _ in range(round(dy * 0.039)):
            a = U(0, 0.84)
            v = dy * a
            xx = x + a * delta
            p.edge(
                xx,
                y + v,
                xx + U(-1, 1),
                y + v + min(dy * 0.1, U(1, 8)),
                tint(cur, U(-11, 10)),
                U(0.4, 2.1),
            )
        if chance() < 0.41:
            p.edge(x, y, x + stride, y + U(-1, 2), shade(cur, EDGE, U(0.12, 0.64)), U(0.27, 0.96))
    for _ in range(trees):
        i = randint(1, len(xs) - 2)
        x, y = xs[i], ys[i] + 3
        pine(
            p,
            x,
            y,
            U(tree_height * 0.12, tree_height),
            shade(colour, DEEP, U(0, 1)),
            U(-0.08, 0.08),
        )
    p.rect(start, bottom - 1, end, bottom + 1, DEEP)


def town(p, cx, baseline, w, tall, n):
    loc = []
    for _ in range(n):
        x = U(-1, 1)
        h = U(0, tall) * (1 - abs(x)) ** 0.61
        loc.append((baseline - h, cx + x * w / 2))
    loc.sort()
    for y, x in loc:
        z = U(0.59, 1.5)
        hall(p, x, y, 17 * z, 11 * z, 0.28 * (baseline - y) / tall + 0.04, 0.52)


def wharf(p, x, y, w):
    p.rect(x, y, x + w, y + 2.6, DEEP)
    p.edge(x, y - 1, x + w, y - 1, EDGE, 0.69)
    for a in range(int(x), int(x + w), 10):
        p.edge(a, y - 1, a, H, DEEP, 1.54)
        p.edge(a, y, a + 9, H, UMBER, 0.77)
        if a % 50 < 10:
            p.edge(a, y - 10.5, a, y, DEEP, 1.01)
            flame(p, a, y - 10.6, 1.65, 14)


def harbour(p):
    for x in (1368, 1402, 1886, 1955, 1995):
        h = U(54, 128)
        keep(p, x, 454, 16, h, U(16, 54), 0, STONE, 3)
    cliff(
        p,
        [
            (1160, 520),
            (1230, 504),
            (1350, 456),
            (1510, 420),
            (1600, 363),
            (1720, 367),
            (1918, 403),
            (2040, 470),
            (2300, 527),
        ],
        H,
        SLATE,
        160,
        6,
        36,
    )
    # The upper ward. The high spire sits just to the right of the moon.
    for x, y, w, h, r, flag in [
        (1620, 343, 21, 128, 64, 0),
        (1660, 312, 30, 133, 77, 0),
        (1694, 317, 44, 174, 90, 25),
        (1728, 315, 33, 125, 70, 0),
        (1776, 348, 30, 140, 51, 13),
        (1741, 317, 15, 157, 49, 0),
        (1686, 230, 18, 98, 46, 0),
        (1591, 381, 18, 131, 39, 0),
        (1532, 405, 21, 111, 42, 16),
        (1811, 366, 21, 94, 59, 0),
    ]:
        keep(p, x, y, w, h, r, flag, shade(STONE, SLATE, chance()), 4)
    hall(p, 1697, 338, 139, 92, 0.5)
    wall(p, 1662, 192, 60, 142, SLATE)
    for i in range(5):
        sash(p, 1671 + i * 10.4, 204, 3.8, 22, i != 1)
    p.rect(1658, 233, 1726, 236, DEEP)
    p.edge(1658, 232, 1726, 232, TIN, 0.8)
    for x, y, w, h, r, flag in [
        (1630, 304, 23, 93, 0, 0),
        (1660, 303, 21, 127, 45, 11),
        (1723, 309, 20, 124, 38, 0),
        (1751, 328, 32, 89, 49, 0),
        (1602, 353, 35, 102, 24, 0),
        (1551, 387, 29, 91, 0, 17),
        (1783, 374, 24, 105, 24, 0),
    ]:
        keep(p, x, y, w, h, r, flag, SLATE, 3)
    # A rose window and a pair of tall buttresses.
    p.shape([(1659, 293), (1693, 235), (1729, 293)], UMBER)
    p.stroke([(1655, 294), (1693, 231), (1731, 294)], EDGE, 1.54)
    p.oval(1693, 268, 9, 9, LAMP, DEEP, 1.8)
    p.oval(1693, 268, 5, 5, None, SLATE, 1.1)
    for i in range(8):
        p.edge(1693, 268, 1693 + 9 * sin(i * pi / 4), 268 + 9 * cos(i * pi / 4), SLATE, 0.93)
    p.light(1693, 268, 26, 114)
    for i in range(8):
        sash(p, 1621 + 20 * i, 298, 3.5, 16, chance() < 0.58)
    cliff(
        p,
        [
            (1440, 480),
            (1470, 402),
            (1579, 339),
            (1617, 310),
            (1712, 321),
            (1790, 340),
            (1851, 415),
            (1925, 497),
        ],
        H,
        UMBER,
        20,
        4,
        16,
    )
    rampart(p, 1508, 350, 18, 19, 44)
    for x, h in ((1501, 44), (1552, 59), (1611, 66), (1712, 67), (1784, 62), (1854, 54)):
        keep(p, x, 394, 29, h, 0, 10 if x == 1611 else 0, UMBER, 2)
    keep(p, 1581, 386, 23, 109, 38, 14, UMBER, 3)
    keep(p, 1825, 396, 19, 94, 43, 12, UMBER, 3)
    cliff(
        p,
        [
            (1270, 520),
            (1370, 484),
            (1449, 422),
            (1524, 392),
            (1650, 369),
            (1790, 380),
            (1825, 380),
            (1898, 448),
            (2000, 525),
        ],
        H,
        (13, 23, 33),
        80,
        5,
        40,
    )
    town(p, 1540, 497, 597, 82, 129)
    town(p, 1890, 483, 414, 45, 58)
    cliff(
        p,
        [
            (1140, 520),
            (1260, 502),
            (1440, 486),
            (1470, 502),
            (1640, 483),
            (1721, 477),
            (1836, 468),
            (1950, 481),
            (2230, 520),
        ],
        H,
        DEEP,
        48,
        3,
        29,
    )
    for x, y, w, h, r in [
        (1440, 500, 24, 76, 15),
        (1840, 484, 22, 72, 48),
        (1930, 489, 18, 78, 0),
        (1690, 493, 29, 73, 0),
        (1750, 482, 20, 62, 20),
    ]:
        keep(p, x, y, w, h, r, 0, SLATE, 3)
    for xx in (1310, 1486, 1610, 1794, 2020):
        town(p, xx, 513, 128, 24, 12)
    wharf(p, 1195, 514, 313)
    wharf(p, 1558, 509, 270)
    wharf(p, 1941, 512, 134)


def arcade(p, x, y, n, w, h):
    for i in range(n):
        xx = x + i * w
        # The inside edges are open so ranges remain visible through the stone.
        a = xx + w / 2
        arc = [(a + w * 0.436 * cos(t), y + h - h * 0.78 * sin(t)) for t in np.linspace(0, pi, 57)]
        p.shape([(xx, y), (xx + w, y), (xx + w, y + h), *arc, (xx, y + h)], SLATE)
        for t in np.linspace(0.09, pi - 0.09, 32):
            p.edge(
                a + w * 0.436 * cos(t),
                y + h - h * 0.78 * sin(t),
                a + w * 0.50 * cos(t),
                y + h - h * 0.85 * sin(t),
                DEEP,
                1,
            )
        p.stroke(arc, DEEP, w * 0.036)
        p.stroke([(x - 2, y - 2) for x, y in arc], EDGE, 0.76)
        p.stroke(
            [(a + w * 0.478 * cos(t), y + h - h * 0.83 * sin(t)) for t in np.linspace(0, pi, 57)],
            STONE,
            2,
        )
    for i in range(n + 1):
        a = x + i * w
        wall(p, a - w * 0.065, y, w * 0.13, h + 30, UMBER, 0.36)
        p.rect(a - w * 0.089, y + h - 5, a + w * 0.089, y + h + 23, DEEP)
        p.edge(a - w * 0.089, y + h - 5, a + w * 0.089, y + h - 5, STONE, 1.3)
    p.rect(x - w * 0.15, y - 4, x + w * (n + 0.15), y + 5, UMBER)
    p.edge(x - w * 0.15, y - 4, x + w * (n + 0.15), y - 4, EDGE, 1)
    p.edge(x - w * 0.15, y - 10, x + w * (n + 0.15), y - 10, SLATE, 1)
    for xx in np.arange(x - w * 0.1, x + n * w + w * 0.1, 5):
        p.edge(xx, y - 11, xx, y - 4, SLATE, 0.87)
    for xx in np.arange(x, x + n * w + w * 0.1, w * 0.5):
        p.edge(xx, y - 20, xx, y - 4, UMBER, 1.16)
        p.edge(xx - 2, y - 22, xx + 2, y - 22, DEEP, 1.2)
        flame(p, xx, y - 20, 2.4, 17)


def valley(p):
    # A distant watch on the approach.
    for x in (560, 784, 946):
        keep(p, x, 481, U(13, 25), U(54, 128), U(0, 32), 12, STONE, 2)
    cliff(
        p,
        [(0, 299), (510, 374), (685, 454), (753, 417), (891, 491), (1102, 515)],
        H,
        SLATE,
        395,
        9,
        38,
    )
    town(p, 798, 510, 550, 48, 70)
    cliff(p, [(0, 292), (522, 396), (632, 453), (727, 478), (1120, 525)], H, DEEP, 279, 8, 79)
    arcade(p, 1018, 468, 6, 68, 54)
    # Hills retreat into a fishing village.
    cliff(
        p,
        [
            (1940, 522),
            (2110, 480),
            (2240, 356),
            (2390, 411),
            (2550, 279),
            (2663, 380),
            (2791, 485),
            (2958, 524),
        ],
        H,
        SLATE,
        510,
        11,
        45,
    )
    cliff(
        p,
        [
            (2070, 526),
            (2110, 424),
            (2206, 433),
            (2269, 477),
            (2454, 420),
            (2598, 394),
            (2720, 445),
            (2893, 520),
        ],
        H,
        UMBER,
        372,
        5,
        57,
    )
    for x, y in [(2170, 428), (2280, 483), (2440, 454), (2500, 462), (2620, 428)]:
        hall(p, x, y, 36, 22)
    town(p, 2514, 507, 332, 63, 64)
    wharf(p, 2330, 509, 357)
    cliff(
        p,
        [(3030, 529), (3304, 388), (3450, 293), (3630, 351), (3790, 438), (3890, 485), (4060, 525)],
        H,
        SLATE,
        491,
        6,
        41,
    )
    arcade(p, 2568, 306, 6, 178, 219)
    for x in (2746, 3280):
        keep(p, x, 434, 62, 238, 68, 24, SLATE, 4)
        wall(p, x - 35, 310, 70, 152, UMBER, 0.36)
        for dx in (-31, 31):
            keep(p, x + dx, 333, 20, 132, 34, 11, UMBER, 3)
        p.oval(x, 264, 16, 16, DEEP, EDGE, 1)
        p.oval(x, 264, 12, 12, UMBER, LAMP, 1.3)
        for i in range(12):
            p.edge(
                x + 12 * sin(pi * i / 6),
                264 + 12 * cos(pi * i / 6),
                x + 10 * sin(pi * i / 6),
                264 + 10 * cos(pi * i / 6),
                WARM,
                1,
            )
        p.stroke([(x - 6, 259), (x, 264), (x + 8, 259)], FLAME, 1.2)
        p.light(x, 264, 34, 73)
        rampart(p, x - 42, 322, 7, 12, 35)
        for dx in (-24, 0, 24):
            sash(p, x + dx, 329, 4.2, 12, True)
        cliff(p, [(x - 123, 524), (x - 34, 398), (x + 34, 385), (x + 94, 512)], H, DEEP, 30, 4, 43)
        town(p, x, 509, 196, 57, 38)
    # The last few cottages before the open sea.
    cliff(p, [(3400, 528), (3598, 380), (3694, 432), (3880, 469), (3984, 516)], H, DEEP, 273, 5, 56)
    hall(p, 3767, 464, 61, 26)
    keep(p, 3777, 453, 16, 59, 39)
    town(p, 3736, 508, 339, 41, 79)
    wharf(p, 3720, 512, 290)


def beacon(p):
    cx = 4450
    cliff(
        p,
        [(3977, 523), (4216, 471), (4389, 370), (4535, 342), (4730, 424), (4980, 306), (5260, 288)],
        H,
        SLATE,
        185,
        7,
        46,
    )
    # Cut stone tower with alternating pale masonry and bands of iron.
    for i in range(157):
        y = 105 + i * 2
        w = 21 + (y - 105) / 13
        band = (i + 1) // 25 % 2
        for a, b, col in [
            (-1, -0.93, TIN),
            (-0.93, -0.62, (137, 146, 153)),
            (-0.62, -0.3, (87, 99, 111)),
            (-0.3, 0.04, (48, 61, 75)),
            (0.04, 0.44, SLATE),
            (0.44, 1, (16, 27, 42)),
        ]:
            if band:
                col = shade(col, DEEP, 0.76)
            p.rect(cx + w * a, y, cx + w * b, y + 2, tint(col, U(-6, 6)))
        for _ in range(9):
            x = U(-w, w)
            c = shade(EDGE, DEEP, (x + w) / (2 * w))
            p.edge(cx + x, y, cx + min(w, x + U(0, 4)), y, tint(c, U(-12, 10)), 0.5)
    for i in range(5):
        y = 165 + i * 46
        x = cx - 3 - i * 2.7
        sash(p, x, y, 6, 13, i != 3)
        p.rect(x - 5, y + 14, x + 5, y + 16, STONE)
    # Watch room. The beam itself is a live layer in the browser.
    for dx in (-28, -16, 0, 16, 28):
        p.edge(cx + dx, 113, cx + dx * 0.61, 135, DEEP, 3)
    wall(p, cx - 23, 65, 46, 46, UMBER)
    p.rect(cx - 20, 75, cx + 20, 102, (255, 179, 73))
    p.rect(cx - 14, 75, cx + 14, 102, FLAME)
    for dx in (-20, -15, -7, 7, 15, 20):
        p.edge(cx + dx, 72, cx + dx, 106, SLATE, 1.12)
    p.oval(cx, 89, 6, 8, (255, 255, 243))
    p.rect(cx - 37, 105, cx + 37, 111, DEEP)
    p.rect(cx - 31, 110, cx + 31, 114, SLATE)
    p.edge(cx - 36, 103, cx + 36, 103, EDGE, 1.1)
    for dx in range(-36, 37, 4):
        p.edge(cx + dx, 94, cx + dx, 105, DEEP, 0.8)
    p.edge(cx - 36, 94, cx + 36, 94, DEEP, 1.3)
    steeple(p, cx, 70, 49, 32)
    pennant(p, cx, 38, 25)
    p.light(cx, 88, 123, 128)
    p.light(cx, 88, 68, 145, (255, 216, 103))
    p.light(cx, 88, 29, 138, FLAME)
    # Watchkeeper's cottage and descending steps.
    hall(p, 4534, 400, 123, 53)
    for x in (4497, 4506, 4550, 4560):
        sash(p, x, 357, 5, 17, True)
    wharf(p, 4078, 509, 296)
    for x in np.arange(4080, 4366, 42):
        p.edge(x, 505, x, 482, UMBER, 1.65)
        p.stroke([(x, 482), (x + 20, 488), (x + 42, 482)], DEEP, 0.64)
        flame(p, x, 481, 2.6, 17)
    cliff(
        p,
        [
            (4170, 522),
            (4280, 488),
            (4318, 444),
            (4401, 388),
            (4524, 380),
            (4620, 419),
            (4820, 510),
            (5100, 357),
            (5260, 305),
        ],
        H,
        DEEP,
        109,
        5,
        32,
    )
    for i in range(52):
        x = 4201 + i * 4
        y = 504 - i * 1.95
        p.rect(x, y, x + 7, y + 3, STONE)
        p.edge(x, y, x + 7, y, EDGE, 0.47)
        if i % 7 == 0:
            p.edge(x + 1, y, x + 1, y - 12, UMBER, 1.3)
            flame(p, x + 1, y - 13, 1.65, 11)
    for _ in range(144):
        x = U(4588, W)
        pine(p, x, 454 + U(0, 57), U(63, 195), shade(DEEP, SLATE, U(0, 0.35)), U(-0.08, 0.07))


def banks():
    seed(29012)
    p = Paper(W, H, dpi=2)
    valley(p)
    harbour(p)
    beacon(p)
    # Line of dark rocks along the edge of the land.
    for _ in range(3250):
        x = U(0, W)
        if any(a < x < b for a, b in [(1040, 1230), (2900, 3140), (3880, 4180)]):
            continue
        r = U(0.3, 9)
        p.shape(
            [
                (x - r, 521),
                (x - r * 0.43, 518 - r * 0.43),
                (x + r * 0.65, 518 - r * 0.27),
                (x + r, 521),
            ],
            choice([UMBER, DEEP]),
        )
    im = grain(p.bloom(), 2.9)
    size = round(W * 1.5), round(H * 1.5)
    save(im, "harbours", size, quality=92)
    save(daylight(im), "harbours-sun", size, quality=87)


def verge():
    seed(44713)
    # Scattered patches of grass and broken mooring poles drift past the near bank.
    p = Paper(1730, 240, 2)
    for start, length, ht in [(0, 318, 33), (1420, 310, 44), (552, 362, 14), (941, 189, 12)]:
        for i in range(length):
            x = start + i
            scale = max(0, 1 - abs(i - length / 2) * 2 / length)
            if start == 0:
                scale = 1 - i / length
            if start > 1400:
                scale = i / length
            y = 242 - U(0.4, 1.1) * scale * ht
            p.oval(x, y + 5, 11, 7, DEEP)
            p.edge(x, y, x, 243, DEEP, 3)
            for _ in range(2):
                k = U(5, 72) * scale
                bend = U(-0.3, 0.5) * k
                p.shape(
                    [(x - 1.6, y), (x + bend * 0.23, y - k * 0.64), (x + bend, y - k), (x + 1, y)],
                    DEEP,
                )
                if chance() < 0.067:
                    p.edge(x + bend * 0.29, y - k * 0.65, x + bend * 0.95, y - k, DEEP, 2.45)
    for x in (62, 714, 1622):
        wharf(p, x - 11, 192, 42)
        p.rect(x - 4, 129, x + 4, 233, DEEP)
        p.edge(x - 4, 129, x - 4, 223, SLATE, 1.6)
        for y in range(148, 162, 3):
            p.edge(x - 6, y, x + 5, y - 2, SLATE, 1.9)
    for x in (0, 1600, 1640, 1661, 31, 76, 151, 154, 158, 169):
        pine(p, x, 267, U(88, 223), (4, 10, 16), U(-0.06, 0.08))
    save(p.im, "shallows", (2200, 305), quality=82)


if __name__ == "__main__":
    banks()
    verge()
