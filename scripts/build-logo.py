#!/usr/bin/env python3
"""Generate LocaX logo SVGs with the wordmark converted to outlines (no font dependency).

Usage: python3 scripts/build-logo.py
Needs: fonttools, brotli. Reads Fraunces from node_modules (@fontsource-variable/fraunces).
Colours come from the 60-30-10 palette: Almond Cream, Cypress Lacquer, Blood Orange.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2"
OUT = ROOT / "apps/web/public/brand"
APP = ROOT / "apps/web/src/app"

ALMOND, CYPRESS, ORANGE = "#EFE5D2", "#1D3A34", "#FF4A12"


def mark(fill, stroke, gap, accent=ORANGE, sw=4.6, radius=13):
    """Exchange mark on a 48x48 grid: two arrow-tipped strokes crossing as an X."""
    a = "M12 12 L36 36 M26 36 L36 36 L36 26"   # top-left -> bottom-right, arrow tip bottom-right
    b = "M12 36 L36 12 M26 12 L36 12 L36 22"   # bottom-left -> top-right, arrow tip top-right
    common = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
    return (
        f'<rect width="48" height="48" rx="{radius}" fill="{fill}"/>'
        f'<path d="{a}" stroke="{stroke}" stroke-width="{sw}" {common}/>'
        f'<path d="{b}" stroke="{gap}" stroke-width="{sw + 2.6}" {common}/>'  # gap so the orange stroke reads as on top
        f'<path d="{b}" stroke="{accent}" stroke-width="{sw}" {common}/>'
    )


def load_font(weight=700):
    f = TTFont(str(FONT))
    return instancer.instantiateVariableFont(f, {"wght": weight})


def text_paths(font, text, size, x0, baseline, colors):
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    scale = size / font["head"].unitsPerEm
    x, parts = x0, []
    for ch, color in zip(text, colors):
        name = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        gs[name].draw(pen)
        d = pen.getCommands()
        if d:
            parts.append(
                f'<path fill="{color}" transform="translate({x:.2f} {baseline}) scale({scale:.5f} {-scale:.5f})" d="{d}"/>'
            )
        x += gs[name].width * scale
    return "".join(parts), x


def wordmark(font, mark_svg, text_color, title):
    size, gap = 40, 12
    body, end = text_paths(font, "LocaX", size, 48 + gap, 37, [text_color] * 4 + [ORANGE])
    w = round(end + 2)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 48" width="{w}" height="48" role="img" aria-label="{title}">'
        f"<title>{title}</title>{mark_svg}{body}</svg>"
    )


def icon(mark_svg, title):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="{title}">'
        f"<title>{title}</title>{mark_svg}</svg>"
    )


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    font = load_font(700)
    on_light = mark(CYPRESS, ALMOND, CYPRESS)   # cypress tile for almond backgrounds
    on_dark = mark(ALMOND, CYPRESS, ALMOND)     # almond tile for cypress backgrounds
    files = {
        "logo.svg": wordmark(font, on_light, CYPRESS, "LocaX"),
        "logo-dark.svg": wordmark(font, on_dark, ALMOND, "LocaX"),
        "icon.svg": icon(on_light, "LocaX icon"),
        "icon-dark.svg": icon(on_dark, "LocaX icon"),
    }
    for name, svg in files.items():
        (OUT / name).write_text(svg + "\n")
    # Favicon: heavier strokes so it survives 16px
    fav = icon(mark(CYPRESS, ALMOND, CYPRESS, sw=5.6, radius=12), "LocaX")
    (APP / "icon.svg").write_text(fav + "\n")
    print("wrote", ", ".join(files), "and app/icon.svg")


if __name__ == "__main__":
    main()
