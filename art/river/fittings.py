"""Paint the turning courier's sails, hull, transom and cabin at unfolded sizes."""

from math import cos, pi, sin
from random import choice, gauss, uniform

from banks import DEEP, EDGE, FLAME, LAMP, SLATE, TIN, UMBER
from courier import BLACK, BLUE, BRASS, BROWN, GILT, GLOW, lantern, sails
from paint import Paper, grain, save, seed, shade, tint


def window(p, x, y, w=10, h=20):
    p.rect(x - w / 2 - 1, y - 1, x + w / 2 + 1, y + h + 1, BLACK)
    p.oval(x, y, w / 2, w / 2, GILT, BLACK, 1)
    p.rect(x - w / 2, y, x + w / 2, y + h, choice([GLOW, LAMP, FLAME]))
    p.edge(x, y - w / 2, x, y + h, UMBER, 1.6)
    p.edge(x - w / 2, y + h / 3, x + w / 2, y + h / 3, BROWN, 1.65)
    p.edge(x - w / 2 - 1, y + h, x + w / 2 + 1, y + h, BRASS, 1.1)
    p.light(x, y + h / 2, w * 2.2, 90)


def cabin(p):
    for x, y, w, n in [(390, 68, 108, 6), (387, 153, 114, 5)]:
        p.rect(x + 5, y + 22, x + w - 5, y + 71, BROWN)
        p.rect(x + 8, y + 25, x + w - 8, y + 71, BLACK)
        for j in range(8):
            p.edge(x + 6, y + 28 + j * 5, x + w - 6, y + 28 + j * 5, UMBER, 3)
        p.shape([(x, y + 21), (x + 14, y), (x + w - 14, y), (x + w, y + 21)], SLATE)
        for j in range(21):
            p.edge(x + 14 + (w - 28) * j / 20, y, x + w * j / 20, y + 21, DEEP, 3)
        p.edge(x, y + 21, x + w, y + 21, GILT, 2.1)
        p.edge(x + 14, y, x + w - 14, y, TIN, 1)
        for j in range(n):
            window(p, x + 17 + j * (w - 34) / (n - 1), y + 31, 10 if n == 6 else 13)
        for dx in (6, w - 6):
            p.edge(x + dx, y + 22, x + dx, y + 65, BRASS, 2.4)
            p.oval(x + dx, y + 26, 1.6, 1.65, GLOW)
    for t in range(5):
        p.edge(401, 157 + 3 * t, 486, 157 + 3 * t, BLUE, 1.3)
    p.oval(444, 166, 9.5, 9.5, DEEP, GILT, 2)
    p.shape([(444, 158), (449, 166), (444, 173), (439, 166)], FLAME)
    p.light(444, 166, 30, 134)


def planks(p):
    # The long side wraps round a curved bow. Each board follows the sheer.
    for i in range(364):
        t = i / 363
        rail = 291 + sin(pi * t) * 22 - 11 * t**5
        bottom = 370 - 9 * (1 - t) ** 8 - 86 * t**10
        p.edge(i + 8, rail, i + 8, bottom, BLACK, 1.75)
    for j in range(12):
        band = []
        for i in range(365):
            t = i / 364
            rail = 291 + sin(pi * t) * 22 - 11 * t**5
            bottom = 370 - 9 * (1 - t) ** 8 - 86 * t**10
            band.append((8 + i, rail + (bottom - rail) * j / 12))
        if not j:
            for x, y in band[::17]:
                p.edge(x, y - 11, x, y, GILT, 1.44)
            p.stroke([(x, y - 12) for x, y in band], UMBER, 3)
            p.stroke([(x, y - 13) for x, y in band], GILT, 1.23)
            p.stroke(band, GILT, 4)
            p.stroke([(x, y - 1) for x, y in band], FLAME, 1.2)
            continue
        colour = choice([UMBER, BROWN, (53, 42, 37), BLUE])
        p.stroke(band, colour, 3.9)
        p.stroke(band, BRASS if j in (2, 7, 10) else DEEP, 0.9)
        for _ in range(37):
            x, y = choice(band[:-10])
            p.edge(x, y + 1, x + uniform(1.2, 7), y + 1, tint(colour, uniform(-9, 17)), 1.1)
        for x, y in band[3:-8:21]:
            p.oval(x, y + 0.9, 0.73, 0.73, choice([GILT, BRASS, UMBER]))
    for j in range(9):
        x = 30 + 37 * j
        y = 306 + sin(pi * (x - 8) / 364) * 22
        p.oval(x, y, 5.7, 5.7, DEEP, BRASS, 1.35)
        p.oval(x, y, 2.86, 2.86, GLOW)
        p.light(x, y, 17, 162)


def transom(p):
    # A gilt stern with carving, a hanging rudder and the same crown as the sail.
    for y in range(393, 480):
        t = (y - 393) / 87
        w = 76 - 27 * t**2
        p.edge(84 - w, y, 84 + w, y, shade(BROWN, BLACK, t), 2)
    for j in range(14):
        y = 395 + j * 6
        w = 76 - 27 * (j / 14) ** 2
        p.curve([(84 - w, y), (84, y + 10), (84 + w, y)], DEEP, 2)
        if j in (0, 3, 10):
            p.curve([(84 - w, y), (84, y + 10), (84 + w, y)], GILT, 2.5)
            p.curve([(84 - w, y - 1), (84, y + 9), (84 + w, y - 1)], FLAME, 0.97)
    for sign in (-1, 1):
        for x in (29, 48, 65):
            a = 84 + sign * x
            p.edge(a, 386, a, 414, BRASS, 2)
            p.oval(a, 385, 2, 2, GILT)
            p.oval(a, 407, 2.5, 2.5, GLOW)
            p.light(a, 407, 11, 126)
        for i in range(120):
            a = i * 0.055
            r = 16 - a * 2
            x, y = 84 + sign * (42 + cos(a) * r), 436 + sin(a) * r * 0.7
            p.oval(x, y, 1.2, 1.2, GILT if i < 80 else BRASS)
        p.curve([(84 + sign * 74, 398), (84 + sign * 65, 451), (84, 450)], BRASS, 3.5)
        p.curve([(84 + sign * 74, 398), (84 + sign * 65, 451), (84, 450)], GILT, 1.3)
    p.edge(84, 440, 84, 487, BLACK, 12)
    p.edge(81, 440, 81, 486, BRASS, 2)
    for y in [458, 472]:
        p.edge(77, y, 91, y, GILT, 2)
    p.oval(84, 428, 22, 23, BLUE, GILT, 2.8)
    p.oval(84, 428, 18, 19, DEEP, EDGE, 1.2)
    p.shape([(70, 422), (77, 426), (84, 417), (91, 426), (98, 422), (94, 435), (74, 435)], FLAME)
    p.edge(75, 438, 93, 438, GILT, 2)
    p.light(84, 428, 32, 113)


def foam(p):
    # A thin streak of foam. Layer several at different angles and widths.
    for i in range(1680):
        t = uniform(0, 1)
        centre = 444 + 3 * sin(t * 11) + 1.5 * cos(t * 21)
        x = 285 + 206 * t
        y = centre + gauss(0, 4 + t * 9)
        if abs(y - 444) > 46:
            continue
        length = uniform(0.7, 11) * (1 - 0.62 * t)
        c = choice([TIN, EDGE, (194, 221, 248), (200, 237, 249), (176, 208, 235)])
        a = round(uniform(72, 246) * sin(t * pi) ** 0.55)
        p.edge(x, y, x + length, y + uniform(-2, 1), (*c, a), uniform(0.65, 2.2))


def fittings():
    seed(29066)
    p = Paper(512, 512, 4)
    sails(p)
    cabin(p)
    planks(p)
    transom(p)
    lantern(p, 448, 307, 1.28)
    # The open chest beneath the boom. Eight gilded edges catch the light.
    for j in range(8):
        x, y = 189 + j * 9, 395 + abs(4 - j) * 1.33
        p.shape([(x, y), (x + 9, y - 1), (x + 11, y + 25), (x + 1, y + 25)], BLUE)
        p.stroke([(x, y + 19), (x, y), (x + 9, y - 1), (x + 11, y + 20)], GLOW, 1.34)
    p.rect(185, 415, 264, 440, BROWN)
    for x in (187, 200, 223, 249, 262):
        p.edge(x, 415, x, 439, BRASS, 2.8)
    p.edge(186, 415, 264, 415, GILT, 2.1)
    p.rect(219, 419, 229, 425, GLOW)
    foam(p)
    save(grain(p.bloom(), 1.6), "fittings", (1024, 1024), quality=92)


if __name__ == "__main__":
    fittings()
