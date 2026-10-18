#!/usr/bin/env python3
"""
Builds public/fonts/material-symbols-subset.woff2: a self-hosted copy of the
Material Symbols Outlined icon font containing ONLY the icons listed in
public/fonts/material-symbols-subset.names.txt (one ligature name per line).

Why self-host: the page used to fetch the full icon font from Google Fonts.
When that request was blocked, slow or failed, every icon showed as an empty
box or as its raw name ("search", "arrow_forward"). Serving a small subset from
our own origin removes that dependency, works offline in the installed app,
and lets the Content-Security-Policy drop the extra font origin for icons.

Usage (needs Python 3, `pip install fonttools brotli`, and the font package):
  npm pack material-symbols@0.48.0 && tar xzf material-symbols-0.48.0.tgz
  python3 scripts/build-icon-font.py package/material-symbols-outlined.woff2

The font is Apache-2.0 licensed (Google / Material Symbols).
Axes: weight pinned to 400, grade 0, optical size 24; FILL stays variable so
style={{ fontVariationSettings: "'FILL' 1" }} (filled icons) keeps working.
"""
import io
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

src = sys.argv[1]
names = [n.strip() for n in open("public/fonts/material-symbols-subset.names.txt") if n.strip()]

font = TTFont(src)
font = instancer.instantiateVariableFont(font, {"wght": 400, "GRAD": 0, "opsz": 24})
# Round-trip through bytes so the variation tables are fully materialised
# (the subsetter trips on lazily-loaded gvar entries otherwise).
_buf = io.BytesIO()
font.save(_buf)
_buf.seek(0)
font = TTFont(_buf)

# Icons are typed as text ("arrow_forward"); the font turns the spelled-out
# letters into one glyph through a ligature rule. Resolve each requested name
# by spelling it the same way, so renamed icons that kept an alias still work.
DIGITS = "zero one two three four five six seven eight nine".split()
def spell(name):
    return ["underscore" if c == "_" else "digit_" + DIGITS[int(c)] if c.isdigit() else c for c in name]

spelled_to_glyph = {}
for lk in font["GSUB"].table.LookupList.Lookup:
    for st in lk.SubTable:
        st = getattr(st, "ExtSubTable", st)
        for first, ligs in getattr(st, "ligatures", {}).items():
            for lig in ligs:
                spelled_to_glyph[tuple([first] + list(lig.Component))] = lig.LigGlyph

order = set(font.getGlyphOrder())
resolved, missing = set(), []
for n in names:
    g = spelled_to_glyph.get(tuple(spell(n)))
    if not g:
        missing.append(n)
        continue
    resolved.add(g)
    if g + ".fill" in order:  # filled variant, switched on by the FILL axis
        resolved.add(g + ".fill")
if missing:
    sys.exit("Icons not present in this font version: " + ", ".join(missing))

opts = subset.Options()
opts.flavor = "woff2"
opts.layout_features = ["liga", "rlig", "calt", "rvrn"]
opts.layout_closure = False  # keep ONLY the requested ligatures
opts.glyph_names = False
opts.notdef_outline = True
opts.name_IDs = [1, 2, 3, 4, 6]
opts.drop_tables += ["DSIG"]

# Glyphs: the ligature result glyphs (named after the icon) + the plain
# characters the ligature is spelled with (a-z, 0-9, underscore).
chars = set("abcdefghijklmnopqrstuvwxyz0123456789_")
glyphs = resolved | {"space", ".notdef"}
sub = subset.Subsetter(opts)
sub.populate(glyphs=glyphs, unicodes=[ord(c) for c in chars])
sub.subset(font)
font.flavor = "woff2"
font.save("public/fonts/material-symbols-subset.woff2")
print("wrote public/fonts/material-symbols-subset.woff2")
