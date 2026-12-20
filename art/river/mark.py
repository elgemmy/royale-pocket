"""The crown and two waves from the mainsail, simplified for bookmarks."""

from math import pi, sin

from paint import ROOT
from PIL import Image, ImageDraw


def make_mark(width, inset, radius):
    image = Image.new("RGBA", (640, 640))
    draw = ImageDraw.Draw(image)
    ink = (7, 14, 23)
    gold = (255, 207, 132)
    draw.rounded_rectangle((0, 0, 639, 639), radius, fill=ink)
    u = 640 / (44 + 2 * inset)

    def xy(x, y):
        return ((x + inset) * u, (y + inset) * u)

    draw.polygon(
        [xy(x, y) for x, y in [(4, 13), (14, 19), (22, 7), (30, 19), (40, 13), (35, 29), (9, 29)]],
        gold,
    )
    for x, y in [(4, 12), (22, 6), (40, 12)]:
        draw.ellipse([xy(x - 2.2, y - 2.2), xy(x + 2.2, y + 2.2)], gold)
    draw.polygon([xy(x, y) for x, y in [(22, 17), (25, 21), (22, 25), (19, 21)]], ink)
    for start, y in [(9, 33), (13, 38)]:
        coords = [
            xy(start + (44 - 2 * start) * i / 80, y + sin(i * pi / 40) * 1.6) for i in range(81)
        ]
        draw.line(coords, gold, round(2.4 * u), joint="curve")
        for x, y in [coords[0], coords[-1]]:
            r = 1.2 * u
            draw.ellipse([(x - r, y - r), (x + r, y + r)], gold)
    return image.resize((width, width), Image.Resampling.LANCZOS)


if __name__ == "__main__":
    make_mark(64, 2, 130).save(ROOT / "crown.png", optimize=True)
    make_mark(180, 7, 0).save(ROOT / "touch.png", optimize=True)
