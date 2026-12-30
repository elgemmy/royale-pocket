"""The long exposure sky, stone moon, distant peaks, valley mist and rippled surface."""

from math import sin
from random import choice, random
from random import uniform as u

import numpy as np
import paint
from paint import (
    Paper,
    array,
    bound,
    daylight,
    field,
    grain,
    line_noise,
    mix,
    raster,
    save,
    seed,
)
from scipy import ndimage as ndi


def atmosphere():
    seed(110)
    w, h = 2280, 920
    y, x = np.mgrid[0:h, 0:w].astype("f")
    wind = field(w, h, (140, 88), 6, 0.55) * 23 + field(w, h, (61, 37), 6, 0.59) * 8
    cloud = field(w, h, (400, 45), 7, 0.61)
    cloud = ndi.map_coordinates(
        cloud, [y + wind * 0.67 + x * 0.045, x + wind * 1.3], order=1, mode="reflect"
    )
    mist = field(w, h, (221, 17), 6, 0.58)
    depth = bound((y / h - 0.17) / 0.84) ** 1.85
    dust = np.exp(-(((x + y * 1.28 - 2090) / 240) ** 2))
    haze = field(w, h, (100, 110), 7, 0.72) * 0.32
    starfield = dust * bound(0.42 + haze)
    plume = bound((cloud * 0.46 - 0.09 + mist * 0.10 + depth * 0.4)) * bound((y / h - 0.08) * 1.3)
    veil = field(w, h, 295, 5) * 1.4
    light = bound(np.exp(-(((x - 1490) / 1030) ** 2)) + field(w, h, (410, 94), 3) * 0.07)
    sky = mix(array((4, 9, 19)), array((65, 103, 143)), depth * light)
    sky += veil[..., None] + starfield[..., None] * array((13, 14, 26))
    sky += plume[..., None] * array((22, 28, 36))
    sky += np.exp(-(((h - y) / 170) ** 2))[..., None] * array((87, 83, 70))
    sky += paint.rng.normal(0, 1.9, (h, w)).astype("f")[..., None]
    p = Paper(w, h, 1)
    p.im.paste(raster(sky))
    for _ in range(12100):
        a, b = int(u(0, w)), int(u(0, h))
        if random() < b / h * 0.62 + plume[b, a]:
            continue
        v = bound((random() ** 7) * 0.84 + u(0.01, 0.08)) * (1 - b / h * 0.44)
        if random() < 0.5 and random() > starfield[b, a] * 1.8:
            continue
        ash = array(choice([(139, 193, 245), (208, 225, 249), (247, 242, 203)]))
        pixel = tuple(np.minimum(255, sky[b, a] + ash * v).astype(int))
        p.draw.point((a, b), pixel)
        if v > 0.66 and random() < 0.34:
            p.light(a, b, choice([4, 7, 10]), 65, (167, 202, 255))
            if random() < 0.27:
                p.edge(a - 2, b, a + 2, b, (118, 146, 181))
                p.edge(a, b - 3, a, b + 3, (98, 124, 159))
                p.draw.point((a, b), (253, 245, 232))
    save(p.bloom().convert("RGB"), "midnight", quality=92)
    day = mix(array((203, 223, 227)), array((255, 235, 194)), depth)
    day += veil[..., None] * 1.7 + plume[..., None] * array((30, 22, 18))
    day += paint.rng.normal(0, 1.5, (h, w)).astype("f")[..., None]
    save(raster(day), "morning", quality=86)


def moon():
    seed(8121)
    n = 680
    q = np.linspace(-1.04, 1.04, n, dtype="f")
    x, y = np.meshgrid(q, q)
    disk = x * x + y * y
    z = np.sqrt(bound(1 - disk))
    lava = field(n, n, 62, 7, 0.55)
    cr = field(n, n, 16, 6, 0.68)
    d = field(n, n, 105, 6, 0.60)
    # Large basins and separate impact rings arranged on a convex surface.
    mare = np.zeros_like(x)
    for i, j, ra in [
        (-0.59, -0.41, 0.2),
        (-0.39, -0.23, 0.3),
        (-0.12, -0.62, 0.21),
        (-0.27, 0.09, 0.19),
        (0.03, -0.19, 0.15),
        (0.39, -0.22, 0.21),
        (0.68, -0.08, 0.22),
        (0.19, 0.16, 0.17),
        (0.69, -0.32, 0.08),
        (-0.68, 0.22, 0.11),
    ]:
        mare += np.exp(-((x - i) ** 2 + (y - j) ** 2) / ra**2)
    detail = field(n, n, 4, 3, 0.65)
    albedo = bound(1.13 * mare + lava * 0.17 + cr * 0.12 + d * 0.10 - 0.17)
    etched = np.zeros_like(x)
    for _ in range(480):
        i, j = u(-0.97, 0.97), u(-0.97, 0.97)
        r = u(0.1, 1) ** 3 * 0.066 + 0.004
        ix = int((i + 1.04) * n / 2.08)
        iy = int((j + 1.04) * n / 2.08)
        nbh = round(n * r * 0.83 + 2)
        box = np.s_[max(0, iy - nbh) : iy + nbh, max(0, ix - nbh) : ix + nbh]
        rho = np.hypot((x[box] - i), (y[box] - j)) / r + detail[box] * 0.04
        etched[box] += np.exp(-(((rho - 1) / 0.13) ** 2)) * 14 - bound(1 - rho) * 18
    fan = np.arctan2(y - 0.54, x + 0.21)
    rays = bound((np.cos(fan * 36 + 0.9 * cr) + np.cos(fan * 53 + cr) + 0.3) * 0.49) * np.exp(
        -np.hypot(x + 0.21, y - 0.54) * 2.8
    )
    base = 195 + 37 * z - 53 * albedo + cr * 3.1 + detail * 3.9 + d * 3 + etched + 30 * rays
    body = base[..., None] * array((1, 1.004, 1.016))
    save(raster(body, bound((1 - disk) * n * 0.28)), "luna", size=(600, 600), quality=91)


def ridges():
    seed(710)
    w, h = 3920, 610
    skyline = [
        (0, 200),
        (164, 80),
        (335, 201),
        (440, 160),
        (491, 231),
        (680, 151),
        (840, 319),
        (978, 154),
        (1054, 128),
        (1221, 272),
        (1390, 380),
        (1650, 220),
        (1810, 61),
        (1890, 170),
        (1925, 118),
        (2184, 339),
        (2360, 237),
        (2470, 298),
        (2630, 220),
        (2780, 282),
        (3003, 192),
        (3245, 331),
        (3433, 213),
        (3590, 118),
        (3750, 302),
        (3920, 233),
    ]
    y, x = np.mgrid[0:h, 0:w].astype("f")
    sil = (
        np.interp(x[0], *zip(*skyline))
        + line_noise(w, 94, 7, 0.61) * 17
        + line_noise(w, 440, 4) * 2
    )
    sil = sil.astype("f")
    height = y - sil
    fall = field(w, h, (49, 80), 6, 0.64)
    folds = field(w, h, (19, 59), 6, 0.58)
    erosion = field(w, h, (6, 17), 4, 0.72)
    drift = fall * 17 + 10 * folds + 2 * erosion
    # Inverted downhill runs with light coming from the upper right.
    cut = ndi.map_coordinates(
        field(w, h, (11, 185), 6, 0.65),
        [y, x + drift + (0.42 * sin(1) + 0.26 * np.sin(x * 0.021)) * y],
        order=1,
        mode="reflect",
    )
    stone = ndi.map_coordinates(
        field(w, h, (41, 170), 7, 0.57), [y, x + 0.48 * drift - y * 0.78], order=1, mode="reflect"
    )
    face = np.gradient(ndi.gaussian_filter1d(sil, 11))
    light = bound(0.23 + face * 0.57 + 0.27 * stone + 0.17 * folds + 0.25 * cut)
    snow = bound(
        1.65
        * (light + 0.33 * stone + 0.14 * erosion - 0.06 * fall + 0.23 * cut - height / 245.0 - 0.12)
    )
    contrast = (light * 38 + snow * 65 + fall * 5 + erosion * 2 + cut * 4 + stone * 2) * np.exp(
        -np.maximum(0, height) / 180
    )
    bank = array((29, 50, 73)) + contrast[..., None] * array((0.90, 0.98, 1.05))
    ash = field(w, h, (172, 18), 7, 0.56)
    vapour = bound((y - 280) / 277 + ash * 0.093 + 0.055 * field(w, h, 95, 5))
    bank = mix(bank, array((126, 151, 167)), vapour)
    a = bound(height + 0.48) * bound(0.88 + height * 0.002)
    p = Paper(w, h, 1)
    p.im.paste(raster(bank, a))
    for j in range(3):
        at = np.interp(
            x[0],
            np.arange(0, w + 128, 128),
            paint.rng.uniform(265 + j * 65, 492 + j * 30, len(np.arange(0, w + 128, 128))),
        )
        at = ndi.gaussian_filter1d(at, 55) + line_noise(w, 23) * 6
        col = [(41, 63, 87), (28, 50, 71), (22, 38, 53)][j]
        grove = Paper(w, h, 1)
        grove.shape(list(zip(np.arange(w), at)) + [(w, h), (0, h)], col)
        for i in range(w * 2):
            a = u(0, w - 0.1)
            ht = u(1.4, 6 + j * 4)
            grove.shape(
                [
                    (a - ht * 0.15, at[int(a)] + 1),
                    (a, at[int(a)] - ht),
                    (a + ht * 0.15, at[int(a)] + 1),
                ],
                col,
            )
        base = np.asarray(grove.im, dtype="f")
        fade = bound((y - at - 13) / 107 + ash * 0.07 + 0.058 * field(w, h, (83, 23)))
        lit = mix(base[:, :, :3], array((121 - 11 * j, 143 - 11 * j, 161 - 13 * j)), fade)
        cloud = mix(
            lit,
            array((171, 187, 190)),
            bound((0.7 + ash * 0.2) * bound((y - 369 - j * 48) / 72)) * 0.38,
        )
        p.im.alpha_composite(raster(cloud, base[:, :, 3] / 255))
    result = grain(p.im, 2.1)
    save(result, "ridge", quality=86)
    save(daylight(result), "ridge-sun", quality=80)


def water():
    seed(2220)
    w, h = 1650, 440
    y, x = np.mgrid[:h, :w].astype("f")
    delta = field(w, h, (96, 26), 5)
    folds = field(w, h, (42, 3.8), 6, 0.6)
    edge = field(w, h, (14, 1.35), 3, 0.7)
    spec = ndi.map_coordinates(
        folds, [y + delta * 3 + edge * 0.32, x + delta * 2], order=1, mode="reflect"
    )
    glint = bound((spec + edge * 0.5 - 1.6) * 0.9)
    tonal = bound(0.5 + spec * 0.14 + edge * 0.07 + glint * 0.25)
    save(raster(np.repeat((tonal * 255)[..., None], 3, axis=2)), "current", quality=86)


if __name__ == "__main__":
    atmosphere()
    moon()
    ridges()
    water()
