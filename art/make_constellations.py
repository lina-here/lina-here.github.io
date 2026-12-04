"""Page-ground constellation tile -> public/constellations.svg (replaces the fleck dots; art/make_flecks.py kept).
Lina 2026-12-04, from art/backdrop ideas.png: dots -> connected stars, like constellations. Ground colour and
portrait unchanged. Faint field stars + a few small constellations (stars joined by hairlines), low opacity so
CV text stays readable. Run: python3 art/make_constellations.py
"""
import math
import random
from pathlib import Path

WIDTH, HEIGHT = 1400, 1000
CONSTELLATIONS = 6
FIELD_STARS = 90
MARGIN = 90  # constellations stay inside the tile so lines never cut at the repeat seam
STAR = '#fff6ef'
random.seed(23)

parts = []


def star(x, y, radius, alpha, glow=False):
    if glow:
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{radius * 4.5:.1f}" fill="url(#glow)" opacity="{alpha * 0.55:.2f}"/>')
    parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{radius:.2f}" fill="{STAR}" opacity="{alpha:.2f}"/>')


# field stars: faint, scattered
for _ in range(FIELD_STARS):
    star(random.uniform(0, WIDTH), random.uniform(0, HEIGHT), random.uniform(0.35, 0.9), random.uniform(0.15, 0.4))

# constellations: centres spread on a loose grid so they do not pile up
cells = [(column, row) for column in range(3) for row in range(2)]
random.shuffle(cells)
for column, row in cells[:CONSTELLATIONS]:
    centre_x = MARGIN + (column + random.uniform(0.25, 0.75)) * (WIDTH - 2 * MARGIN) / 3
    centre_y = MARGIN + (row + random.uniform(0.25, 0.75)) * (HEIGHT - 2 * MARGIN) / 2
    count = random.randint(4, 8)
    spread = random.uniform(70, 130)
    points = []
    while len(points) < count:
        angle, distance = random.uniform(0, 2 * math.pi), random.uniform(15, spread)
        x = min(max(centre_x + math.cos(angle) * distance, MARGIN / 2), WIDTH - MARGIN / 2)
        y = min(max(centre_y + math.sin(angle) * distance * 0.8, MARGIN / 2), HEIGHT - MARGIN / 2)
        if all(math.hypot(x - px, y - py) > 22 for px, py in points):
            points.append((x, y))
    # join like a star chart: each new star links to its nearest already-linked star (a small tree)
    linked, lines = [points[0]], []
    for point in points[1:]:
        nearest = min(linked, key=lambda other: math.hypot(point[0] - other[0], point[1] - other[1]))
        lines.append((nearest, point))
        linked.append(point)
    if count >= 6:  # one closed loop now and then, as real figures have
        lines.append((points[-1], points[1]))
    for (x1, y1), (x2, y2) in lines:
        parts.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"/>')
    for index, (x, y) in enumerate(points):
        bright = index == 0 or random.random() < 0.2
        star(x, y, random.uniform(1.4, 2.2) if bright else random.uniform(0.8, 1.4),
             random.uniform(0.6, 0.85) if bright else random.uniform(0.4, 0.65), glow=bright)

lines_svg = ''.join(part for part in parts if part.startswith('<line'))
stars_svg = ''.join(part for part in parts if not part.startswith('<line'))
svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}">'
    f'<defs><radialGradient id="glow"><stop offset="0" stop-color="{STAR}" stop-opacity="0.9"/>'
    f'<stop offset="1" stop-color="{STAR}" stop-opacity="0"/></radialGradient></defs>'
    f'<g stroke="{STAR}" stroke-width="0.6" stroke-opacity="0.22" stroke-linecap="round">{lines_svg}</g>'
    f'<g>{stars_svg}</g></svg>\n'
)
Path(__file__).resolve().parent.parent.joinpath('public', 'constellations.svg').write_text(svg, encoding='utf-8')
print(len(parts), 'shapes')
