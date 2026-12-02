"""Build a flat, hand-drawn SVG version of the Algaentia logo with outlined text."""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import cairosvg

OUT = sys.argv[1]

FONTS = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "fonts")
# OFL fonts from Google Fonts, pinned to fixed weights
BASK = instantiateVariableFont(TTFont(os.path.join(FONTS, "LibreBaskerville.ttf")), {"wght": 650})  # Libre Baskerville
AVEN = instantiateVariableFont(TTFont(os.path.join(FONTS, "Montserrat.ttf")), {"wght": 500})        # Montserrat Medium


def text_path(font, glyphs, x, baseline, size, tracking=0.0, kern=None):
    """Return (svg path d, advance width) for a list of glyph names set at size px."""
    gs = font.getGlyphSet()
    upm = font["head"].unitsPerEm
    s = size / upm
    pen = SVGPathPen(gs)
    cx = x
    for i, g in enumerate(glyphs):
        # flip y and scale font units into canvas pixels
        tp = TransformPen(pen, (s, 0, 0, -s, cx, baseline))
        gs[g].draw(tp)
        cx += gs[g].width * s + tracking * size
        if kern and i < len(glyphs) - 1:
            cx += kern.get(i, 0)
    return pen.getCommands(), cx - x - tracking * size


def names(font, text):
    """Map characters to glyph names via the cmap."""
    cmap = font.getBestCmap()
    return [cmap[ord(c)] for c in text]


def width(font, text, size, tracking=0.0):
    """Measure set width of a string."""
    _, w = text_path(font, names(font, text), 0, 0, size, tracking)
    return w


# ---------- wordmark "Algaentia" ----------
WM_SIZE = 200            # font size so cap A is ~185 px tall
WM_BASE = 1032           # baseline y
alga_g = names(BASK, "Alga")
entia_g = names(BASK, "ent") + ["dotlessi"] + names(BASK, "a")   # dotless i, leaf goes on top
_, w1 = text_path(BASK, alga_g, 0, 0, WM_SIZE, -0.01)
_, w2 = text_path(BASK, entia_g, 0, 0, WM_SIZE, -0.01)
WM_X = (1254 - (w1 + w2)) / 2 + 15
alga_d, _ = text_path(BASK, alga_g, WM_X, WM_BASE, WM_SIZE, -0.01)
entia_d, _ = text_path(BASK, entia_g, WM_X + w1, WM_BASE, WM_SIZE, -0.01)

# x position of the dotless i, for the leaf accent
_, w_ent = text_path(BASK, names(BASK, "ent"), 0, 0, WM_SIZE, -0.01)
i_x = WM_X + w1 + w_ent + BASK.getGlyphSet()["dotlessi"].width * WM_SIZE / BASK["head"].unitsPerEm / 2

# ---------- "BIOTECH LABS" ----------
SUB_SIZE = 44
SUB_TRACK = 0.16
sw = width(AVEN, "BIOTECH LABS", SUB_SIZE, SUB_TRACK)
sub_x = (1254 - sw) / 2
sub_d, _ = text_path(AVEN, names(AVEN, "BIOTECH LABS"), sub_x, 1128, SUB_SIZE, SUB_TRACK)

# ---------- tagline, split into three colour runs ----------
TAG_SIZE = 27
TAG_TRACK = 0.14
runs = ["ALGAE ", "INTELLIGENCE", " FOR A SUSTAINABLE TOMORROW"]
tw = width(AVEN, "".join(runs), TAG_SIZE, TAG_TRACK)
tx = (1254 - tw) / 2
tag_d = []
for r in runs:
    d, w = text_path(AVEN, names(AVEN, r), tx, 1190, TAG_SIZE, TAG_TRACK)
    tag_d.append(d)
    tx += w + TAG_TRACK * TAG_SIZE

# ---------- droplets and cells ----------
drops = [(488, 462, 21), (601, 346, 11), (432, 515, 9), (588, 306, 7), (421, 548, 6), (470, 425, 5)]
cells = [(737, 392, 29), (792, 465, 19), (697, 322, 8), (812, 525, 12), (771, 520, 7),
         (858, 658, 20), (895, 706, 12), (830, 610, 8), (920, 735, 7)]

drop_svg = "\n".join(
    f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#drop)" stroke="#0A5DAE" stroke-opacity=".45" stroke-width="1.5"/>'
    f'<circle cx="{x - r*0.35:.1f}" cy="{y - r*0.4:.1f}" r="{r*0.28:.1f}" fill="#fff" opacity=".85"/>'
    for x, y, r in drops)
cell_svg = "\n".join(
    f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#cell)" stroke="#2C7A1C" stroke-width="{max(1.5, r/8):.1f}"/>'
    f'<circle cx="{x}" cy="{y}" r="{r*0.3:.1f}" fill="#2C7A1C"/>'
    for x, y, r in cells)

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1254 1254" width="1254" height="1254">
  <title>Algaentia Biotech Labs</title>
  <defs>
    <linearGradient id="blueLeg" x1="0" y1="1" x2="0.8" y2="0">
      <stop offset="0" stop-color="#0A4FA8"/><stop offset=".55" stop-color="#1E88D8"/><stop offset="1" stop-color="#7FD0F5"/>
    </linearGradient>
    <linearGradient id="blueCrest" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#0B5DB5"/><stop offset=".6" stop-color="#3AA6E6"/><stop offset="1" stop-color="#CDEEFC"/>
    </linearGradient>
    <linearGradient id="blueSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#E6F7FF" stop-opacity=".9"/><stop offset="1" stop-color="#7FD0F5" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="greenLeg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1F6B1A"/><stop offset=".45" stop-color="#5DAA2C"/><stop offset="1" stop-color="#2C7A1C"/>
    </linearGradient>
    <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#9CD04A"/><stop offset=".6" stop-color="#5FAE2E"/><stop offset="1" stop-color="#2E7D1E"/>
    </linearGradient>
    <linearGradient id="wordGreen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5FAE2E"/><stop offset="1" stop-color="#2A6E1C"/>
    </linearGradient>
    <linearGradient id="swoosh" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2AA3E3"/><stop offset="1" stop-color="#0A4FA8"/>
    </linearGradient>
    <radialGradient id="drop" cx=".4" cy=".35" r=".7">
      <stop offset="0" stop-color="#D9F3FF"/><stop offset="1" stop-color="#2E92DA"/>
    </radialGradient>
    <radialGradient id="cell" cx=".5" cy=".5" r=".55">
      <stop offset="0" stop-color="#B5E06A"/><stop offset="1" stop-color="#4F9E24"/>
    </radialGradient>
  </defs>

  <!-- blue water leg -->
  <path fill="url(#blueLeg)" d="M630,55 C600,175 520,335 432,482 C345,628 255,742 165,806
           C285,814 420,790 515,801 C486,705 545,618 680,593 C610,560 562,552 512,570
           C568,445 630,320 652,218 C660,165 646,105 630,55 Z"/>
  <!-- lighter wave crest over the lower blue leg -->
  <path fill="url(#blueCrest)" d="M515,801 C486,705 545,618 680,593 C600,580 520,610 470,660
           C420,710 330,770 230,800 C330,792 430,785 515,801 Z"/>
  <!-- glossy highlight along the upper blue leg -->
  <path fill="url(#blueSheen)" d="M630,70 C612,170 560,280 500,390 C560,300 615,200 645,120 C642,100 636,85 630,70 Z"/>

  <!-- green algae leg -->
  <path fill="url(#greenLeg)" d="M630,55 C700,165 762,330 852,500 C925,640 1000,742 1095,771
           C1005,800 925,802 870,796 C822,700 762,560 722,432 C692,335 666,262 652,218
           C646,160 640,105 630,55 Z"/>
  <!-- lighter inner band where the cells sit -->
  <path fill="#8CC63F" opacity=".55" d="M648,150 C690,250 730,360 775,450 C830,560 880,660 950,745
           C890,700 840,620 800,540 C752,440 700,320 660,215 Z"/>
  <!-- leaf crossbar -->
  <path fill="url(#leaf)" d="M540,528 C655,500 785,540 852,640 C882,688 892,748 870,796
           C828,718 758,620 540,528 Z"/>
  <path fill="none" stroke="#2E7D1E" stroke-width="3" stroke-linecap="round" opacity=".7"
        d="M560,530 C680,545 790,610 862,760"/>

  {cell_svg}
  {drop_svg}

  <!-- wordmark -->
  <path fill="#12427F" d="{alga_d}"/>
  <path fill="url(#wordGreen)" d="{entia_d}"/>
  <!-- blue swoosh crossing the A -->
  <path fill="url(#swoosh)" d="M{WM_X-70:.1f},{WM_BASE+8} C{WM_X+10:.1f},{WM_BASE-30} {WM_X+130:.1f},{WM_BASE-48} {WM_X+235:.1f},{WM_BASE-22} C{WM_X+130:.1f},{WM_BASE-34} {WM_X+20:.1f},{WM_BASE-16} {WM_X-70:.1f},{WM_BASE+8} Z"/>
  <!-- leaf accent on the i -->
  <path fill="url(#leaf)" transform="translate({i_x - 6:.1f},{WM_BASE - 0.5*WM_SIZE:.1f}) scale({WM_SIZE/236:.3f}) rotate(-35)"
        d="M0,0 C10,-30 40,-48 70,-46 C62,-18 34,2 0,0 Z"/>

  <!-- subtitle with side rules -->
  <path fill="#12427F" d="{sub_d}"/>
  <line x1="125" y1="1112" x2="{sub_x - 28:.1f}" y2="1112" stroke="#12427F" stroke-width="2.5"/>
  <line x1="{sub_x + sw + 28:.1f}" y1="1112" x2="1135" y2="1112" stroke="#12427F" stroke-width="2.5"/>

  <!-- tagline -->
  <path fill="#1D63B0" d="{tag_d[0]}"/>
  <path fill="#3E8E26" d="{tag_d[1]}"/>
  <path fill="#1D63B0" d="{tag_d[2]}"/>
</svg>
'''

p = os.path.join(OUT, "logo-flat.svg")
open(p, "w").write(svg)
cairosvg.svg2png(url=p, write_to=os.path.join(OUT, "_flat-preview.png"), output_width=1254, background_color="white")
print(os.path.getsize(p) // 1024, "KB")
