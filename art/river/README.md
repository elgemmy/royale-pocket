# The Royal Crossing artwork

These are the editable originals for the little courier, the river, and fourteen
inventory illustrations. The drawings, lighting, texture and terrain come from
the Python sources in this directory. They need no external image inputs.
The app uses the rendered files in `public/river` directly. Python is optional.

## Rebuild

From the repository root, use a Python 3.12 environment. The reference render
used Python 3.12.14 with the Pillow wheel containing libwebp 1.6.0.

```sh
python3 -m venv /tmp/pocket-art
/tmp/pocket-art/bin/python -m pip install -r art/river/requirements.txt
export RIVER_OUT=/tmp/pocket-render
for layer in weather banks courier cards mark fittings channel; do
  /tmp/pocket-art/bin/python -B "art/river/$layer.py" || exit 1
done
diff -qr public/river "$RIVER_OUT"
cmp public/favicon.png "$RIVER_OUT/crown.png"
cmp public/apple-touch-icon.png "$RIVER_OUT/touch.png"
```

Omit `RIVER_OUT` to replace the app's plates. If you redraw the crest, also
copy `public/river/crown.png` to `public/favicon.png` and `public/river/touch.png`
to `public/apple-touch-icon.png` for existing bookmarks. Encoded bytes can change with
different numerical libraries or codecs. Seeds are fixed within each drawing.
Run the scripts separately so each starts with a fresh random stream.

## Compose a new scene

- `weather.py` draws a sky, a separate moon, a distant mountain range and a
  greyscale current texture. Morning uses a clear sun drawn by the app.
- `banks.py` draws the near bank in one continuous 5260 × 520 coordinate space.
  The castle, twin clocks and lighthouse are centred near x = 1694, 3072 and 4450. The lamp sits at (4450, 88). Align the lower edge with the waterline.
  The shallows are a separate repeating foreground.
- `courier.py` builds a 470 × 350 transparent vessel. The keel touches the lower
  edge. Use it as the still broadside while the other paintings load.
- `fittings.py` lays out planking, sails, stern, cabin, eight-card chest, foam
  and lamp on a 512 × 512 sheet. The sailing version in `application/rig.ts`
  uses the same sails and projects these pieces onto the turning hull.
- `channel.py` paints a day and a night sheet in 1600 × 1056 coordinates.
  The arch occupies the top 540 units. At y = 550 the inn, waterfall and
  marker start at x = 0, 602 and 1210. The rectangles in
  `application/channel.ts` also drive the rippled reflection strips.
- `cards.py` draws objects for the local catalogue in an 8∶9 frame. Put names
  and elixir labels in the UI for readability and translation.
- `mark.py` draws the crown and two wakes for browser and home-screen icons.
- `paint.py` holds the shared drawing tools and the smaller outputs in `small/`.
  Smaller plates have the same logical coordinates as the large ones.

The live composition, reflection and motion code is in `src/features/crossing`.
Static images convey no required navigation or player information.
