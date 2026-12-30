"""The clock gate, wooded narrows and tide marks. Waterlines are at 540 and 1040."""

from math import cos, pi, sin
from random import choice, uniform as U

from banks import (
    BANNER, DEEP, EDGE, FLAME, LAMP, SLATE, STONE, TIN, UMBER,
    arcade, cliff, flame, hall, keep, pennant, rampart, sash, wall,
)
from courier import BLACK, BRASS, GILT, GLOW, lantern
from paint import Paper, daylight, grain, pine, save, seed, shade, tint


def dial(p, x, y, r):
    for radius, colour in [(1.21, DEEP), (1.14, STONE), (1.06, BRASS), (1.01, GLOW), (0.95, UMBER)]:
        p.oval(x, y, r * radius, r * radius, colour)
    for i in range(60):
        a = i * pi / 30
        s, c = sin(a) * r, cos(a) * r
        t = 0.73 if i % 5 == 0 else 0.86
        p.edge(x + s * 0.93, y + c * 0.93, x + s * t, y + c * t, FLAME, r * (0.06 if t < 0.8 else 0.024))
    for j in range(8):
        s, c = sin(j * pi / 4) * r, cos(j * pi / 4) * r
        p.shape([(x - c * 0.1, y + s * 0.1), (x + s * 0.65, y + c * 0.65),
                 (x + c * 0.1, y - s * 0.1)], BRASS if j % 2 else GILT)
    p.stroke([(x - 0.54 * r, y - 0.38 * r), (x, y), (x + 0.54 * r, y - 0.62 * r)], DEEP, r * 0.14)
    p.stroke([(x - 0.54 * r, y - 0.38 * r), (x, y), (x + 0.54 * r, y - 0.62 * r)], GLOW, r * 0.066)
    p.oval(x, y, r * 0.08, r * 0.08, FLAME)
    p.light(x, y, r * 2.5, 65)


def gate(p):
    for x in (0, 1150):
        arcade(p, x, 139, 2, 225, 401)
    for side in (-1, 1):
        for dx in (567, 616, 730):
            keep(p, 800 + dx * side, 215, U(26, 43), U(109, 136), U(27, 55), 12, SLATE, 3)

    def voussoir(t, d=0):
        return 800 + (285 + d) * cos(t), 540 - (352 + d) * sin(t)

    # Recessed underside, then concentric courses of individually jointed stone.
    arc = [voussoir(i * pi / 180) for i in range(181)]
    p.shape([(423, 105), (1177, 105), (1177, 540), *arc, (423, 540)], UMBER)
    for i in range(55):
        y = 108 + i * 7.7
        for j in range(40):
            x = 420 + j * 20 + (i % 2) * 10
            if ((x - 800) / 359) ** 2 + ((540 - y) / 432) ** 2 > 0.99:
                p.rect(x, y, x + 19.2, y + 7, tint(SLATE, U(-8, 8)))
    for n, (a, b, count, colour) in enumerate(
        [(0, 27, 55, BLACK), (27, 35, 83, STONE), (35, 68, 51, SLATE), (69, 76, 80, STONE)]
    ):
        for j in range(count):
            u = (j + 0.05) * pi / count
            v = (j + 0.98) * pi / count
            pts = [voussoir(u, a), voussoir(u, b), voussoir(v, b), voussoir(v, a)]
            p.shape(pts, tint(colour, U(-5, 10)))
            p.stroke(pts[:3], DEEP if n == 0 else choice([STONE, EDGE, STONE]), 0.86)
            for _ in range(6):
                b1 = U(a, b)
                t = U(u, v)
                p.edge(*voussoir(t, b1), *voussoir(t, min(b, b1 + U(2, 9))), tint(colour, U(-14, 14)), 1.1)
    for d, c, weight in [(0, EDGE, 1.7), (26, DEEP, 4), (29, TIN, 1.45), (34, BRASS, 1.7),
                         (39, UMBER, 2), (63, EDGE, 1.5), (68, DEEP, 4), (76, TIN, 1.4)]:
        p.stroke([voussoir(i * pi / 166, d) for i in range(167)], c, weight)
    for j in range(1, 16):
        t = j * pi / 16
        x, y = voussoir(t, 51)
        p.oval(x, y, 4, 4, UMBER, BRASS, 1)
        flame(p, x, y, 2.65, 24)
    for x in (458, 1142):
        keep(p, x, 532, 125, 399, 86, 28, UMBER, 6)
        for dx in (-54, 54):
            keep(p, x + dx, 379, 40, 219, 58, 12, SLATE, 4)
            wall(p, x + dx - 18, 336, 36, 204, DEEP, 0.17)
        wall(p, x - 60, 381, 120, 159, UMBER)
        for i in range(7):
            sash(p, x - 39 + i * 13, 409, 6, 25, i % 3 != 1)
        rampart(p, x - 67, 372, 10, 13.4, 23)
        for y in (355, 452, 508):
            p.rect(x - 69, y, x + 69, y + 17, DEEP)
            p.edge(x - 70, y, x + 70, y, STONE, 3)
            p.edge(x - 70, y + 3, x + 70, y + 3, EDGE, 1.2)
        p.shape([(x - 18, 223), (x + 18, 223), (x + 18, 341), (x, 361), (x - 18, 341)], BANNER)
        p.edge(x - 15, 229, x - 15, 343, BRASS, 1.5)
        p.edge(x + 15, 229, x + 15, 343, BRASS, 1.5)
        p.shape([(x - 12, 274), (x - 6, 279), (x, 271), (x + 6, 279), (x + 12, 274),
                 (x + 9, 287), (x - 9, 287)], GILT)
        p.edge(x - 8, 291, x + 8, 291, GILT, 2)
        dial(p, x, 199, 31)
        for dx in (-51, 51):
            p.edge(x + dx, 282, x + dx, 311, BLACK, 2)
            lantern(p, x + dx, 319, 1.2)
    for y, h, c in [(103, 10, UMBER), (107, 3, TIN), (109, 4, STONE), (121, 3, DEEP)]:
        p.rect(516, y, 1084, y + h, c)
    for x in range(524, 1082, 6):
        p.edge(x, 91, x, 104, DEEP, 1.58)
    p.edge(516, 90, 1084, 90, DEEP, 3.2)
    for x in range(530, 1081, 54):
        p.edge(x, 105, x, 71, UMBER, 2.4)
        lantern(p, x, 76, 0.64)
    wall(p, 756, 63, 88, 62, DEEP)
    p.shape([(747, 64), (800, 22), (853, 64)], DEEP)
    p.stroke([(747, 64), (800, 22), (853, 64)], BRASS, 2)
    p.edge(800, 28, 800, 11, UMBER, 2)
    flame(p, 800, 12, 4, 14)
    dial(p, 800, 99, 46)
    for x in (713, 887):
        p.edge(x, 124, x, 175, DEEP, 2.1)
        lantern(p, x, 184, 1.06)


def headlands(p):
    # The lights of the last inn before the crossing.
    cliff(p, [(8, 1039), (50, 947), (137, 947), (217, 837), (314, 811), (421, 948),
              (503, 972), (568, 1040)], 1040, SLATE, 126, 6, 89)
    for x, y, h in [(123, 979, 260), (248, 882, 307), (363, 921, 183), (74, 991, 190),
                    (205, 885, 190), (289, 886, 241), (166, 962, 249), (508, 990, 118)]:
        pine(p, x, y, h, DEEP, U(-0.09, 0.08))
    for _ in range(21):
        x = U(101, 424)
        pine(p, x, 991, U(126, 274), shade(DEEP, SLATE, U(0.06, 0.46)), U(-0.11, 0.1))
    for x, y, w in [(356, 967, 38), (429, 987, 60), (395, 1000, 37), (466, 992, 26)]:
        hall(p, x, y, w, w * 0.89, 0.08, 0.97)
    cliff(p, [(12, 1040), (89, 989), (253, 936), (374, 967), (440, 981), (491, 985),
              (569, 1040)], 1040, DEEP, 0, 5)
    for i in range(30):
        x = U(84, 344)
        pine(p, x, 1008 - (x - 84) * 0.13, U(44, 142), UMBER, U(-0.09, 0.08))
    for x in range(420, 558, 25):
        y = 986 + 0.37 * (x - 420)
        p.edge(x, y - 15, x, y + 4, DEEP, 1.6)
        flame(p, x, y - 15, 2.3, 29)
    # A cleft in the rock, waterfall and half-buried watchtower on the sea side.
    cliff(p, [(615, 1040), (738, 743), (834, 749), (898, 852), (981, 811), (1082, 911),
              (1110, 993), (1189, 1040)], 1040, SLATE, 150, 13, 102)
    keep(p, 931, 870, 54, 138, 73, 33, STONE, 4)
    rampart(p, 894, 808, 7, 11, 51)
    cliff(p, [(622, 1040), (724, 741), (818, 801), (912, 842), (986, 835), (1025, 939),
              (1080, 946), (1114, 1007), (1191, 1040)], 1040, UMBER, 33, 6, 71)
    for x, y in [(909, 844), (998, 866), (781, 823), (857, 863), (700, 872), (730, 967),
                 (814, 920), (849, 980), (1036, 970)]:
        pine(p, x, y, U(132, 229), DEEP, U(-0.14, 0.09))
    for i in range(112):
        x = U(924, 961)
        y = 833 + U(6, 22) - (x - 924) * 0.21
        width = U(0.3, 2.2)
        c = shade(STONE, TIN, U(0.08, 0.72))
        p.curve([(x, y), (x + 36, y + 21), (x + 27, 963), (x + U(29, 63), 1037)], c, width)
    for _ in range(550):
        x = U(929, 1060)
        y = 1040 - U(0, 37) * max(0, 1 - abs(x - 996) / 67)
        p.oval(x, y, U(0.5, 7), U(0.5, 2.5), shade(SLATE, TIN, U(0.07, 0.93)))
    cliff(p, [(622, 1040), (729, 958), (867, 982), (924, 1003), (970, 1040)], 1040, DEEP, 31, 5, 51)
    cliff(p, [(1031, 1040), (1079, 970), (1118, 1001), (1191, 1040)], 1040, DEEP, 11, 3, 33)
    for s, w in [(0, 570), (616, 576)]:
        for i in range(142):
            x = s + U(14, w - 12)
            y = U(1034, 1039)
            p.oval(x, y, U(2, 13), U(1, 6), choice([SLATE, DEEP, UMBER]))


def marker(p):
    x = 1396
    for dx in (-32, -20, 0, 22, 38):
        y = 968 + abs(dx) * 0.6
        wall(p, x + dx - 8, y, 16, 1040 - y, UMBER)
    wall(p, x - 11, 881, 22, 159, DEEP, 0.65)
    for y in [979, 983, 987, 991, 995, 999, 1003, 1007]:
        p.edge(x - 44, y + 3, x + 46, y - 6, choice([BRASS, UMBER, SLATE, STONE]), 4)
    for y in (893, 904, 918, 954, 999, 1019):
        p.rect(x - 14, y, x + 14, y + 5, DEEP)
        p.edge(x - 14, y, x + 14, y, GILT, 1.6)
    p.shape([(1358, 874), (1435, 874), (1413, 894), (1375, 894)], UMBER)
    p.rect(1360, 818, 1433, 875, BLACK)
    for i in range(5):
        c = shade(LAMP, FLAME, 1 - abs(2 - i) / 3)
        p.rect(1364 + 14 * i, 820, 1374 + 14 * i, 871, c)
    p.edge(1362, 841, 1431, 841, UMBER, 3)
    p.stroke([(1353, 815), (1396, 768), (1439, 815)], SLATE, 5)
    p.shape([(1350, 815), (1396, 768), (1442, 815)], DEEP)
    for dx in range(-39, 43, 13):
        p.edge(1396 + dx, 816, 1396, 770, EDGE, 1.1)
    p.edge(1396, 784, 1396, 763, DEEP, 5)
    p.edge(1350, 814, 1442, 814, GILT, 2.4)
    p.edge(1356, 875, 1436, 875, GILT, 2.2)
    pennant(p, x, 767, 87)
    for y in (762, 777, 884):
        p.oval(x, y, 4, 4, GILT)
    p.light(x, 844, 175, 140)
    p.light(x, 846, 65, 185)
    p.light(x, 846, 32, 172, GLOW)


if __name__ == "__main__":
    seed(28413)
    p = Paper(1600, 1056, 2)
    gate(p)
    # Trim the hidden footings below the gate before drawing the next row.
    p.rect(0, 541, 1600, 584, (0, 0, 0, 0))
    headlands(p)
    marker(p)
    scene = grain(p.bloom())
    size = 2400, 1584
    save(scene, "channel", size, quality=90)
    save(daylight(scene), "channel-sun", size, quality=87)
