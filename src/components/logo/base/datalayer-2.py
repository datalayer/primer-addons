# Copyright (c) 2021-2026 Datalayer, Inc.
# Distributed under the terms of the Modified BSD License.

"""Draw `datalayer-2.svg`: Datalayer's light-lines logo.

The mark is three thin lines, widening downwards (the brand's three layers),
crossed by one slanted ray. The name is set in Raleway Regular and written as
outlines, so the SVG loads no font. The lines are as thick as the letters'
stems.

The font is not in this repository: it is the branding repository's
`fonts/0-ideas/selection/Raleway/static/Raleway-Regular.ttf` (SIL Open Font
License). Needs `fonttools`.

    python datalayer-2.py <path to Raleway-Regular.ttf> [datalayer-2.svg]

`DatalayerLogo2.tsx` carries the same paths: after a change here, copy the
four `d` attributes and the viewBox width into it.
"""

import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

# The canvas: 117 high, the mark in a square on the left, then the name.
HEIGHT = 117
CAP_TOP = 28.54  # top of the capital D
BASELINE = 87.37
NAME_X = 141.8  # where the D starts
MARGIN = 21.5  # left of the mark, right of the name

# The brand's greens, from the lightest line at the top to the deepest.
LINE_COLORS = ["#1ABC9C", "#16A085", "#117A65"]
NAME_COLOR = "#16A085"

# The mark.
CENTER_Y = 57.955
PITCH = 25.0  # from one line's centre to the next
LEFTS = [37.5, 29.5, 21.5]
RIGHTS = [91.7, 99.7, 107.7]
RAY_X = 61.0  # where the ray crosses the middle line
RAY_LEAN = 0.6  # how far it moves left per unit down
RAY_WIDTH = 9.0  # the gap it leaves in a line
CORNER = 0.77  # the lines' corner radius, drawn as a round stroke


def number(value: float) -> str:
    """A coordinate, at most two decimals."""
    return f"{value:.2f}".rstrip("0").rstrip(".")


def bounds(glyphs, name: str):
    pen = BoundsPen(glyphs)
    glyphs[name].draw(pen)
    return pen.bounds


def segment(x1: float, x2: float, y: float, thickness: float, cut_left: bool, cut_right: bool) -> str:
    """One piece of a line; an end on the ray leans with it."""
    half = thickness / 2
    top, bottom = y - half, y + half
    lean_left = RAY_LEAN * half if cut_left else 0
    lean_right = RAY_LEAN * half if cut_right else 0
    points = [
        (x1 + lean_left, top),
        (x2 + lean_right, top),
        (x2 - lean_right, bottom),
        (x1 - lean_left, bottom),
    ]
    return "M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in points) + "Z"


def main() -> None:
    font = TTFont(sys.argv[1])
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).with_name("datalayer-2.svg")
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    advances = font["hmtx"]
    scale = (BASELINE - CAP_TOP) / font["OS/2"].sCapHeight

    # The name, one outline per letter, at the font's own advances.
    x = NAME_X - bounds(glyphs, cmap[ord("D")])[0] * scale  # no side bearing before the D
    name = []
    for letter in "Datalayer":
        glyph = cmap[ord(letter)]
        pen = SVGPathPen(glyphs, ntos=number)
        glyphs[glyph].draw(TransformPen(pen, (scale, 0, 0, -scale, x, BASELINE)))
        name.append(pen.getCommands())
        x += advances[glyph][0] * scale
    width = round(x + MARGIN)

    # The lines, as thick as a stem (the capital I's width).
    stem = bounds(glyphs, cmap[ord("I")])
    thickness = round((stem[2] - stem[0]) * scale, 2)
    lines = []
    for index, color in enumerate(LINE_COLORS):
        y = CENTER_Y + (index - 1) * PITCH
        ray = RAY_X - RAY_LEAN * (y - CENTER_Y)
        d = segment(LEFTS[index], ray - RAY_WIDTH / 2, y, thickness, False, True) + segment(
            ray + RAY_WIDTH / 2, RIGHTS[index], y, thickness, True, False
        )
        lines.append(
            f'<path d="{d}" fill="{color}" stroke="{color}" stroke-width="{2 * CORNER:.2f}" stroke-linejoin="round"/>'
        )

    out.write_text(
        f'<svg width="100%" height="100%" viewBox="0 0 {width} {HEIGHT}" fill="none" xmlns="http://www.w3.org/2000/svg">'
        f"<title>Datalayer</title>{''.join(lines)}"
        f'<path d="{"".join(name)}" fill="{NAME_COLOR}"/></svg>\n'
    )
    print(f"{out}: {width} x {HEIGHT}, lines {thickness} thick")


if __name__ == "__main__":
    main()
