"""
Tekent het logo uit de letter Besley (public/fonts/Besley-Regular.woff2):

    pip install fonttools brotli uharfbuzz pillow
    python3 scripts/make-logo.py

Uitvoer, allemaal alleen paden (geen lettertype nodig om ze te tonen):
  src/components/logo-paths.js          woordmerk en monogram voor Logo.jsx
  src/assets/logo/*.svg                 losse logobestanden, licht en donker
  public/favicon.svg                    monogram op inkt

Het idee: vaste prijs, punt. De punt is rond en indigo, en iets groter dan
de punt uit de letter zelf, zodat hij ook op 16 pixels overeind blijft.
"""
import io
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
INK, PAPER, INDIGO, INDIGO_ON_INK = '#0b0e11', '#faf8f4', '#4f46e5', '#8b85ff'

font = TTFont(ROOT / 'public/fonts/Besley-Regular.woff2')
font.flavor = None
buf = io.BytesIO()
font.save(buf)
hb_font = hb.Font(hb.Face(buf.getvalue()))
UPM = font['head'].unitsPerEm
S = 1000 / UPM  # alles in een raster van 1000 per em
glyphs = font.getGlyphSet()


def draw(text, tracking=0, word=0):
    """Tekst naar één pad, met kerning. Geeft pad, breedte en grenzen."""
    b = hb.Buffer()
    b.add_str(text)
    b.guess_segment_properties()
    hb.shape(hb_font, b, {'kern': True, 'liga': False})
    pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    bounds = BoundsPen(glyphs)
    x = 0
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        name = font.getGlyphName(info.codepoint)
        t = (S, 0, 0, -S, x + pos.x_offset * S, -pos.y_offset * S)
        glyphs[name].draw(TransformPen(pen, t))
        glyphs[name].draw(TransformPen(bounds, t))
        x += pos.x_advance * S + tracking + (word if text[info.cluster] == ' ' else 0)
    return pen.getCommands(), bounds.bounds


def mark(text, r, gap, **kw):
    """Letters plus punt, bijgesneden tot de vorm zelf."""
    d, (x0, y0, x1, y1) = draw(text, **kw)
    cx, cy = x1 + gap + r, -r  # de punt staat op de basislijn
    x0, y0, y1 = x0 - 12, y0 - 12, y1 + 12  # een haar lucht, anders snijdt de rand mee
    box = (round(x0, 1), round(y0, 1), round(cx + r + 12 - x0, 1), round(y1 - y0, 1))
    return {'d': d, 'cx': round(cx, 1), 'cy': cy, 'r': r, 'box': box}


word = mark('Scott Prins', r=76, gap=60, tracking=-14, word=-40)
mono = mark('S', r=92, gap=44)


def svg(m, fg, dot, title='Scott Prins'):
    vb = ' '.join(str(v) for v in m['box'])
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}">'
            f'<path fill="{fg}" d="{m["d"]}"/><circle cx="{m["cx"]}" cy="{m["cy"]}" r="{m["r"]}" fill="{dot}"/></svg>\n')


def tile(bg, fg, dot, size=1000, rx=200, share=0.6):
    x, y, w, h = mono['box']
    k = size * share / h
    tx, ty = (size - w * k) / 2 - x * k, (size - h * k) / 2 - y * k
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">'
            f'<rect width="{size}" height="{size}" rx="{rx}" fill="{bg}"/>'
            f'<g transform="translate({tx:.1f} {ty:.1f}) scale({k:.4f})"><path fill="{fg}" d="{mono["d"]}"/>'
            f'<circle cx="{mono["cx"]}" cy="{mono["cy"]}" r="{mono["r"]}" fill="{dot}"/></g></svg>\n')


out = ROOT / 'src/assets/logo'
out.mkdir(parents=True, exist_ok=True)
(out / 'scott-prins-woordmerk.svg').write_text(svg(word, INK, INDIGO))
(out / 'scott-prins-woordmerk-wit.svg').write_text(svg(word, PAPER, INDIGO_ON_INK))
(out / 'scott-prins-monogram.svg').write_text(svg(mono, INK, INDIGO))
(out / 'scott-prins-icoon-inkt.svg').write_text(tile(INK, PAPER, INDIGO_ON_INK))
(out / 'scott-prins-icoon-indigo.svg').write_text(tile(INDIGO, '#ffffff', '#ffffff'))
(ROOT / 'public/favicon.svg').write_text(tile(INK, PAPER, INDIGO_ON_INK, share=0.66))

(ROOT / 'src/components/logo-paths.js').write_text(
    '/* Gemaakt door scripts/make-logo.py; niet met de hand aanpassen. */\n'
    f"export const WORDMARK = {{\n  viewBox: '{' '.join(str(v) for v in word['box'])}',\n"
    f"  d: '{word['d']}',\n  cx: {word['cx']},\n  cy: {word['cy']},\n  r: {word['r']},\n}};\n")
print('woordmerk', word['box'], 'monogram', mono['box'])
