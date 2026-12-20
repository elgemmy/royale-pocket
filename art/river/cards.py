"""Miniature illustrated objects, each a new design. The deck never requests game artwork."""

from math import cos, pi, sin
from random import choice, randint
from random import uniform as U

import numpy as np
import paint
from paint import Paper, array, bezier, bound, grain, mix, pine, raster, seed, shade

INK = (7, 14, 24)
RIM = (249, 227, 179)
G = (208, 148, 65)
GLINT = (254, 252, 239)
S = (135, 172, 198)
D = (45, 71, 91)
A = (73, 106, 141)
W = (117, 68, 31)
WINE = (117, 38, 27)
EDGE = (87, 103, 114)
BRASS = (159, 103, 50)
H = (249, 190, 103)
I = (171, 231, 255)
M = (36, 54, 76)
N = (23, 34, 48)
# Plates are 160 x 180 units. The lower 34 units form a quiet band for text.
PALETTE = {
    "hog-rider": (211, 128, 63),
    "musketeer": (135, 103, 179),
    "ice-golem": (74, 169, 215),
    "ice-spirit": (53, 130, 202),
    "skeletons": (139, 134, 176),
    "cannon": (154, 118, 82),
    "fireball": (221, 76, 37),
    "the-log": (56, 146, 112),
    "knight": (190, 149, 82),
    "archers": (183, 94, 117),
    "valkyrie": (213, 101, 47),
    "goblins": (65, 150, 95),
    "zap": (93, 143, 212),
    "tesla": (76, 150, 190),
}


def backdrop(i, env):
    seed(12400 + i * 121)
    p = Paper(160, 180, 4)
    w, h = p.im.size
    y, x = np.mgrid[:h, :w].astype("f") / p.dpi
    fog = paint.field(w, h, (137, 62), 6, 0.57)
    t = bound(1 - np.hypot((x - 84) / 110, (y - 77) / 96) + fog * 0.072)
    a = mix(array(INK), array(env), bound(0.07 + t * 0.94))
    a += np.exp(-(((y - 85) / 38) ** 2 + ((x - 74) / 45) ** 2))[..., None] * array((77, 68, 53))
    p.im.paste(raster(a))
    for j in range(3):
        base = paint.line_noise(160, 6) * 6 + np.linspace(108, 105, 160) + j * 14
        base += np.sin(np.arange(160) / 46) * 10
        col = shade(INK, env, 0.28 - j * 0.103)
        p.shape(list(enumerate(base)) + [(160, 180), (0, 180)], col)
        for k in range(120):
            v = int(U(0, 160))
            if abs(v - 80) > 26:
                pine(p, v, base[v] + 3, U(7, 29), col)
    for k in range(148):
        x, y = U(1, 159), U(0, 145)
        r = U(0.12, 0.79)
        p.oval(x, y, r, r, shade(env, RIM, U(0.1, 1)))
    for k in range(8):
        x, y = U(18, 141), U(10, 125)
        r = U(0.78, 2.5)
        p.shape(
            [
                (x - r, y),
                (x - 0.3, y - 0.3),
                (x, y - 1.6 * r),
                (x + 0.3, y - 0.3),
                (x + r, y),
                (x + 0.3, y + 0.3),
                (x, y + 1.6 * r),
                (x - 0.3, y + 0.3),
            ],
            RIM,
        )
    return p


def polished(p, pts, colour):
    p.shape(pts, colour)
    p.stroke(pts + [pts[0]], INK, 1.44)
    p.stroke(pts[:2], RIM, 0.88)


def shaft(p, a, b):
    p.stroke([a, b], INK, 12)
    p.stroke([a, b], W, 9.43)
    p.stroke([a, b], (158, 82, 35), 6.2)
    p.stroke([(x - 2, y - 2) for x, y in (a, b)], (241, 159, 68), 1.25)
    for i in range(11):
        t = i * 0.052
        x = a[0] + (b[0] - a[0]) * t
        y = a[1] + (b[1] - a[1]) * t
        p.edge(x - 3.1, y - 4.1, x + 4.4, y + 2.7, G if i % 5 == 0 else WINE, 2.33)


def jewel(p, x, y, r):
    p.oval(x, y, r, r, INK, RIM, 1.3)
    p.shape(
        [(x - r * 0.72, y), (x, y - r * 0.78), (x + r * 0.69, y), (x, y + r * 0.73)], (211, 47, 19)
    )
    p.shape([(x - r * 0.67, y), (x, y - r * 0.78), (x + 0.1, y)], (255, 154, 73))
    p.oval(x - 2, y - 2, 1.15, 1.4, GLINT)


def hammer(p):
    shaft(p, (41, 130), (117, 32))
    polished(p, [(52, 51), (72, 28), (91, 30), (139, 69), (134, 88), (115, 103), (96, 87)], D)
    polished(p, [(52, 51), (91, 72), (115, 103), (111, 114), (41, 65)], M)
    p.shape([(53, 49), (72, 28), (88, 32), (71, 61)], S)
    p.shape([(73, 28), (90, 30), (138, 68), (131, 72)], (199, 226, 227))
    p.stroke([(60, 76), (87, 37), (100, 45), (73, 84)], G, 5.6)
    p.stroke([(97, 100), (123, 60), (132, 69), (106, 107)], G, 5.4)
    p.stroke([(56, 80), (86, 38), (91, 36)], RIM, 1.55)
    p.stroke([(94, 101), (122, 60), (127, 59)], RIM, 1.5)
    jewel(p, 97, 68, 9)
    for a, b in [(57, 56), (120, 84), (112, 104), (80, 68)]:
        p.oval(a, b, 1.15, 1.35, RIM)


def feather(p):
    p.curve([(48, 92), (48, 42), (89, 5), (132, 29)], (74, 47, 100), 13)
    for i, (x, y) in enumerate(bezier([(48, 100), (62, 21), (101, 51), (136, 14)], 75)):
        r = sin(i / 75 * pi) ** 0.54
        p.edge(x, y, x - 9 * r, y - 17 * r + U(-1, 1.6), shade((120, 84, 171), RIM, i / 80), 2)
        p.edge(x, y, x + 8 * r, y + 10 * r + U(-1, 1.6), shade((79, 49, 139), S, i / 76), 2)
    p.curve([(48, 100), (62, 21), (101, 51), (136, 14)], GLINT, 1.2)
    p.oval(79, 98, 57, 20, INK, G, 2.45)
    p.shape([(44, 96), (55, 68), (85, 56), (107, 65), (120, 96)], (31, 35, 67))
    p.stroke([(45, 96), (55, 68), (85, 56), (107, 65), (120, 96)], G, 2.45)
    p.edge(55, 69, 85, 56, GLINT, 1.32)
    p.curve([(44, 84), (76, 87), (114, 78)], G, 5)
    p.shape([(28, 92), (123, 81), (146, 63), (130, 100), (100, 111), (66, 108)], (55, 56, 103))
    p.stroke([(27, 92), (123, 81), (146, 63)], RIM, 2.9)
    p.curve([(18, 72), (49, 99), (77, 115), (111, 114)], (68, 53, 113), 9)
    p.curve([(18, 67), (49, 94), (77, 110), (111, 109)], G, 1.95)
    jewel(p, 63, 92, 10)


def frost(p):
    for x, y, r, drift in [
        (65, 125, 66, -28),
        (93, 126, 60, 35),
        (77, 123, 101, 9),
        (89, 136, 54, 14),
        (66, 139, 38, -21),
    ]:
        tip = (x + drift, y - r)
        l = (x + drift * 0.71 - r * 0.21, y - r * 0.72)
        a = (x + drift * 0.7 + r * 0.19, y - r * 0.69)
        mid = (x + drift * 0.67, y - r * 0.60)
        p.shape([tip, a, (x + 8, y), (x - 11, y), l], (48, 121, 176))
        p.shape([l, mid, (x - 4, y), (x - 11, y)], (125, 212, 247))
        p.shape([l, mid, tip], GLINT)
        p.shape([mid, tip, a], I)
        p.shape([a, (x + 8, y), (x + 3, y - 3), mid], (36, 87, 139))
        p.stroke([(x - 10, y), l, tip, a, (x + 9, y)], I, 1.75)
    p.light(81, 89, 51, 109, I)


def comet(p, ice=False):
    a, b, c, d = (
        (GLINT, I, (57, 154, 254), (27, 82, 163))
        if ice
        else (GLINT, (255, 213, 94), (255, 110, 16), (181, 36, 13))
    )
    for col in (d, c, b):
        for i in range(48):
            x, y = U(37, 89), U(76, 123)
            tipx, tipy = U(91, 161), U(7, 48)
            p.stroke(
                bezier([(x, y), (x + 45, y - 12), (tipx - 6, tipy + 17), (tipx, tipy)], 10)[
                    : randint(4, 11)
                ],
                col,
                U(1.2, 5),
            )
    p.oval(62, 95, 34, 34, d)
    p.oval(63, 94, 31, 31, c)
    p.oval(61, 96, 24, 24, b)
    p.oval(65, 95, 19, 19, a)
    if ice:
        for i in range(6):
            t = i * pi / 3
            p.edge(62, 96, 62 + 27 * sin(t), 96 + 27 * cos(t), S, 2.76)
        p.oval(62, 96, 6, 6, GLINT)
    else:
        for i in range(17):
            t = U(0, 2 * pi)
            x, y = 62 + 24 * cos(t), 96 + 24 * sin(t)
            p.oval(x, y, U(2, 5), U(2, 5), choice([b, a, c]))
    p.light(65, 95, 76, 96, b)


def skull(p):
    for a, b in [((39, 117), (120, 76)), ((41, 77), (123, 122))]:
        p.stroke([a, b], INK, 11)
        p.stroke([a, b], (195, 183, 148), 7)
        for x, y in (a, b):
            p.oval(x, y - 3, 5, 5, RIM)
            p.oval(x + 3, y + 3, 4, 5, RIM)
    p.oval(80, 70, 37, 35, (170, 164, 162), INK, 1.5)
    p.rect(63, 80, 95, 114, (202, 194, 163))
    p.oval(76, 65, 32, 31, (236, 226, 194))
    p.curve([(56, 47), (72, 30), (101, 39), (109, 54)], GLINT, 2)
    for x in [65, 95]:
        p.oval(x, 77, 11, 12, INK)
        p.oval(x, 78, 3.2, 3.2, H)
        p.light(x, 78, 15, 134)
    p.shape([(79, 85), (75, 96), (85, 96)], INK)
    for i in range(5):
        p.edge(66 + i * 7, 104, 67 + i * 7, 115, INK, 2.6)
    p.stroke([(81, 36), (74, 45), (79, 49), (73, 62)], (104, 96, 90), 1.4)
    p.stroke([(74, 45), (67, 42), (65, 47)], (102, 86, 74), 0.8)


def cannon(p):
    p.shape([(24, 119), (33, 102), (115, 97), (144, 119)], W)
    p.edge(34, 103, 115, 99, G, 3.7)
    for pos in [(121, 114), (134, 111)]:
        p.oval(*pos, 6, 6, INK, EDGE, 1)
    p.oval(62, 85, 24, 23, INK)
    p.shape([(48, 65), (111, 33), (134, 62), (73, 104)], D)
    p.edge(47, 66, 119, 36, S, 4)
    p.edge(73, 98, 133, 61, INK, 10)
    p.edge(48, 68, 115, 39, RIM, 1.5)
    for j in range(2):
        p.edge(74 + j * 22, 53 - j * 11, 94 + j * 22, 88 - j * 14, BRASS, 6)
        p.edge(74 + j * 22, 53 - j * 11, 94 + j * 22, 88 - j * 14, G, 2)
    p.oval(122, 48, 14, 20, (89, 92, 76), RIM, 2.55)
    p.oval(125, 48, 10, 15, INK)
    p.oval(68, 109, 23, 23, W, INK, 3)
    p.oval(68, 109, 17, 17, N, H, 3)
    for j in range(6):
        x, y = sin(j * pi / 3), cos(j * pi / 3)
        p.edge(68, 109, 68 + x * 17, 109 + y * 17, G, 3.5)
    jewel(p, 68, 109, 7)


def timber(p):
    p.oval(100, 67, 33, 32, W, INK, 1.4)
    p.shape([(77, 44), (125, 88), (84, 124), (37, 73)], W)
    for i in range(32):
        x = 77 + 1.6 * i
        y = 44 + 1.44 * i
        p.edge(x, y, x - 43, y + 34, choice([G, W, BRASS, (116, 72, 48), (162, 114, 64)]), 3.1)
    for j in range(3):
        p.edge(61 + j * 18, 64 + j * 2, 53 + j * 18, 43 + j * 2, W, 7.36)
        p.edge(61 + j * 18, 64 + j * 2, 53 + j * 18, 43 + j * 2, BRASS, 3.1)
    p.oval(58, 99, 36, 31, (87, 64, 42), INK, 2)
    for i in range(7):
        p.oval(58 + i, 99 - i, 32 - 4 * i, 28 - 4 * i, shade(H, W, i / 10), BRASS, 1.5)
    p.stroke([(37, 119), (53, 106), (47, 112), (63, 100)], W, 1.84)
    p.stroke([(87, 84), (73, 90), (80, 92)], W, 2)


def buckler(p):
    pts = [(79, 24), (133, 47), (123, 96), (82, 135), (32, 103), (25, 48)]
    polished(p, pts, W)
    p.stroke(pts + [pts[0]], G, 5.5)
    p.stroke([(80, 32), (126, 51), (116, 92), (81, 124), (40, 98), (33, 52), (80, 32)], RIM, 2.4)
    for i, pt in enumerate(pts):
        dest = pts[(i + 1) % 6]
        p.shape(
            [(80, 76)] + [(80 + (x - 80) * 0.8, 76 + (y - 76) * 0.8) for x, y in (pt, dest)],
            D if i % 2 else M,
        )
    p.edge(79, 34, 81, 119, G, 4.5)
    p.edge(37, 71, 122, 68, G, 4.5)
    jewel(p, 80, 70, 12)


def arrows(p):
    p.curve([(30, 42), (118, 28), (125, 106)], INK, 11)
    p.curve([(30, 42), (118, 28), (125, 106)], G, 7)
    p.curve([(30, 39), (122, 25), (128, 105)], RIM, 1.9)
    p.stroke([(30, 42), (42, 114), (125, 106)], S, 1.82)
    p.edge(28, 130, 124, 27, INK, 7)
    p.edge(28, 130, 124, 27, G, 3.8)
    p.edge(27, 128, 122, 26, RIM, 1.27)
    polished(p, [(93, 46), (134, 18), (112, 65), (108, 44)], S)
    for i in range(9):
        x, y = 29 + i * 2.7, 129 - i * 2.85
        p.edge(x - 8, y - 6, x, y, G, 2.5)
        p.edge(x + 6, y + 7, x, y, H, 2.5)


def axe(p):
    shaft(p, (38, 133), (119, 26))
    polished(p, [(48, 30), (72, 22), (93, 55), (69, 81), (28, 72), (23, 49)], S)
    polished(p, [(97, 64), (124, 64), (143, 83), (130, 107), (105, 123), (94, 113)], A)
    p.shape([(55, 26), (70, 21), (96, 58), (72, 76), (42, 72), (52, 48)], D)
    p.shape([(100, 70), (134, 81), (113, 108), (91, 118), (82, 95)], M)
    p.curve([(50, 26), (12, 61), (44, 75)], RIM, 2.6)
    p.curve([(141, 81), (142, 109), (95, 125)], RIM, 2.7)
    p.edge(63, 39, 113, 81, G, 7)
    jewel(p, 90, 62, 12)


def daggers(p):
    for side in (-1, 1):
        a, b = 80 - 41 * side, 80 + 46 * side
        shaft(p, (a, 121), (80 - 9 * side, 86))
        p.shape([(80 - 34 * side, 96), (80 + 10 * side, 90), (b, 29), (80 - 21 * side, 66)], S)
        p.shape([(80 - 15 * side, 81), (80 + 10 * side, 90), (b, 29)], A)
        p.edge(80 - 14 * side, 86, b, 29, I, 1.4)
        p.edge(80 - 42 * side, 70, 80 + 6 * side, 107, INK, 9)
        p.edge(80 - 42 * side, 70, 80 + 6 * side, 107, G, 6)
        jewel(p, 80 - 18 * side, 89, 6)


def shock(p):
    for _ in range(16):
        x, y = 80, 82
        a = U(0, pi * 2)
        for j in range(6):
            dx, dy = 12 * cos(a) + U(-5, 5), 10 * sin(a) + U(-5, 5)
            p.edge(x, y, x + dx, y + dy, I, 1.53 - 0.2 * j)
            x += dx
            y += dy
    p.shape([(103, 13), (43, 87), (80, 84), (55, 141), (121, 60), (88, 66)], GLINT)
    p.light(80, 82, 63, 128, I)


def coil(p):
    p.shape([(44, 133), (65, 66), (87, 58), (101, 108), (125, 133)], M)
    for i in range(6):
        x, y = 80, 70 + i * 11
        p.oval(x, y, 15 + i * 3, 6, W, G, 3)
        p.edge(x - 10, y + 3, x, y + 5, RIM, 1.48)
    p.oval(80, 46, 15, 20, D, I, 2)
    p.light(80, 46, 66, 156, I)
    p.oval(75, 41, 6, 6, GLINT)
    for side in (-1, 1):
        p.stroke(
            [
                (80 + 11 * side, 50),
                (80 + 31 * side, 38),
                (80 + 34 * side, 69),
                (80 + 53 * side, 64),
                (80 + 62 * side, 83),
            ],
            I,
            2.33,
        )


def draw_all():
    (paint.ROOT / "cards").mkdir(exist_ok=True)
    symbols = [
        hammer,
        feather,
        frost,
        lambda p: comet(p, True),
        skull,
        cannon,
        comet,
        timber,
        buckler,
        arrows,
        axe,
        daggers,
        shock,
        coil,
    ]
    for i, ((slug, col), draw) in enumerate(zip(PALETTE.items(), symbols, strict=True)):
        p = backdrop(i, col)
        draw(p)
        p.bloom()
        y = np.linspace(0, 1, p.im.height, dtype="f")[:, None]
        # Feather into the strip under the card name.
        fade = bound((y - 0.59) / 0.32) ** 1.43
        rgb = mix(np.array(p.im.convert("RGB"), dtype="f"), array(INK), fade)
        paint.save(grain(raster(rgb), 3.7), "cards/" + slug, (272, 306), quality=89)


if __name__ == "__main__":
    draw_all()
