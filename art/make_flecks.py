"""Page-ground flecks tile -> public/flecks.svg.
Sparse, irregular paint specks (Lina 2026-12-02: round dots too obvious, too dense): small square pixels,
little clusters and short dabs, low opacity, loosely spread. Run: python3 art/make_flecks.py
"""
import random
from pathlib import Path

SIZE = 720
SPECKS = 26
random.seed(11)
shapes = []
for _ in range(SPECKS):
    x, y = random.uniform(0, SIZE), random.uniform(0, SIZE)
    alpha = random.uniform(0.18, 0.5)
    kind = random.random()
    if kind < 0.5:      # single pixel square
        s = random.choice([1, 1.5, 2])
        shapes.append(f'<rect x="{x:.0f}" y="{y:.0f}" width="{s}" height="{s}" opacity="{alpha:.2f}"/>')
    elif kind < 0.8:    # loose cluster of 2-4 pixels
        for _ in range(random.randint(2, 4)):
            s = random.choice([1, 1.5])
            shapes.append(f'<rect x="{x + random.uniform(-5, 5):.0f}" y="{y + random.uniform(-5, 5):.0f}" width="{s}" height="{s}" opacity="{alpha * random.uniform(0.6, 1):.2f}"/>')
    else:               # short dab
        w, angle = random.uniform(3, 6), random.uniform(0, 180)
        shapes.append(f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.1f}" height="1.3" opacity="{alpha:.2f}" transform="rotate({angle:.0f} {x:.0f} {y:.0f})"/>')
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{SIZE}" height="{SIZE}" viewBox="0 0 {SIZE} {SIZE}">'
       f'<g fill="#fff6ef" shape-rendering="crispEdges">{"".join(shapes)}</g></svg>\n')
Path(__file__).resolve().parent.parent.joinpath('public', 'flecks.svg').write_text(svg, encoding='utf-8')
print(len(shapes), 'shapes')
