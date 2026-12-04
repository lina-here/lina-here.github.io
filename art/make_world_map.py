"""Hand-drawn world coastline for the gallery map -> public/gallery/world-map.svg.
Lina 2026-12-04, from art/galley ideas.png: an abstract world map with her photos pinned where they happened.
Source: world-atlas countries-110m (Natural Earth; ISC licence, Michael Bostock), read from
../patent-dashboard/site/geo/countries-110m.json. Coastlines only (arcs used by one country = no inner borders),
equirectangular, thinned and wobbled a little so it reads as drawn by hand. Antarctica dropped.
Run: python3 art/make_world_map.py
"""
import json
import random
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[2] / 'patent-dashboard' / 'site' / 'geo' / 'countries-110m.json'
OUTPUT = Path(__file__).resolve().parent.parent / 'public' / 'gallery' / 'world-map.svg'
WIDTH, HEIGHT = 1000, 470
LAT_TOP, LAT_BOTTOM = 80, -56  # crop: no Antarctica, little Arctic
WOBBLE = 1.1  # px of hand jitter
KEEP_EVERY = 2  # thin the points
random.seed(5)

topology = json.loads(SOURCE.read_text())
scale_x, scale_y = topology['transform']['scale']
translate_x, translate_y = topology['transform']['translate']


def decode(arc):
    x = y = 0
    points = []
    for delta_x, delta_y in arc:
        x += delta_x
        y += delta_y
        points.append((x * scale_x + translate_x, y * scale_y + translate_y))
    return points


usage = {}
for geometry in topology['objects']['countries']['geometries']:
    if geometry.get('properties', {}).get('name') == 'Antarctica':
        continue
    polygons = geometry['arcs'] if geometry['type'] == 'MultiPolygon' else [geometry['arcs']]
    for polygon in polygons:
        for ring in polygon:
            for index in ring:
                key = index if index >= 0 else ~index
                usage[key] = usage.get(key, 0) + 1


def project(longitude, latitude):
    return (longitude + 180) / 360 * WIDTH, (LAT_TOP - latitude) / (LAT_TOP - LAT_BOTTOM) * HEIGHT


paths = []
for key, count in usage.items():
    if count != 1:
        continue  # shared arc = border between two countries
    points = decode(topology['arcs'][key])
    points = [point for point in points if point[1] > LAT_BOTTOM - 2]
    if len(points) < 2:
        continue
    thinned = points[::KEEP_EVERY] + [points[-1]]
    segments, current = [], []
    for longitude, latitude in thinned:
        x, y = project(longitude, latitude)
        if current and abs(x - current[-1][0]) > WIDTH / 2:  # dateline jump
            segments.append(current)
            current = []
        current.append((x + random.uniform(-WOBBLE, WOBBLE), y + random.uniform(-WOBBLE, WOBBLE)))
    segments.append(current)
    for segment in segments:
        if len(segment) >= 2:
            paths.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in segment))

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" width="{WIDTH}" height="{HEIGHT}">'
       f'<path d="{" ".join(paths)}" fill="none" stroke="#fff6ef" stroke-width="1.6" stroke-linecap="round" '
       f'stroke-linejoin="round" opacity="0.75"/></svg>\n')
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(svg, encoding='utf-8')
print(len(paths), 'paths', OUTPUT.stat().st_size, 'bytes')
# pin helper for content/gallery.toml: x,y in % of the map
for name, longitude, latitude in [('Geneva', 6.14, 46.2), ('Nairobi', 36.82, -1.29)]:
    x, y = project(longitude, latitude)
    print(name, f'{x / WIDTH * 100:.1f}% {y / HEIGHT * 100:.1f}%')
