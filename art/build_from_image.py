"""Version B portrait: Lina's oil painting (art/portrait-b.png) -> painted page art.

Steps, all in a headless Chromium canvas (no PIL on this machine):
- headroom: canvas extended upward by EXTEND px, filled with mirrored tiles of pure background.
- soften: light blur over the whole painting (Lina 2026-12-02: "a little bit more blurred").
- background: white brush ripples + white pixel flecks, only where the pixel is burgundy ground.
- opening: hair above the tear replaced by ground; crown torn off like a sticker: white torn edge, page shows through.
- lid: the peeled crown with a white die-cut border, transparent PNG.
Outputs public/portrait/b/{painting.jpg,lid.png} + src/lib/v2/portrait-b.json.
Run: python3 art/build_from_image.py
"""
from __future__ import annotations

import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'art' / 'portrait-b.png'
OUT = ROOT / 'public' / 'portrait' / 'b'

SCALE = 1.5          # output pixels per source pixel
EXTEND = 230         # headroom added above the source, source px
BLUR = 1.8           # output px
# Opening, source coordinates (y measured in the source, before EXTEND).
CUT_X, CUT_Y = 642, 120
HOLE_RX, HOLE_RY = 262, 50   # tear half-width; slant of the tear (left end lower)
CROWN_H = 95                 # peeled crown height above the tear
DOME_RX = 330                # half-width of the hair replaced by ground
# Pure-background patch for tiling (right of the hair, above the shoulder).
TILE = (1110, 10, 320, 330)
# Face + lips are red too: never treated as ground.
FACE = (628, 470, 300, 420)
SEED = 7
# Eye openings + iris circles traced on the source: art/eyes-b.json. How far an iris may travel, source px.
LOOK_X, LOOK_Y = 13, 3

JS = r'''
async ({src, P}) => {
  const img = new Image(); img.src = src; await img.decode();
  const S = P.scale, W0 = img.width, H0 = img.height, E = P.extend;
  const W = Math.round(W0 * S), H = Math.round((H0 + E) * S);
  let seed = P.seed;
  const rand = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const range = (a, b) => a + rand() * (b - a);
  const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
  const cx = P.cutX * S, cy = (P.cutY + E) * S, hrx = P.holeRx * S, hry = P.holeRy * S, drx = P.domeRx * S;
  const top = E * S;

  // 1. ground: mirrored tiles of pure background over the whole canvas
  const [ground, g] = make();
  const [tx, ty, tw, th] = P.tile;
  const sw = tw * S, sh = th * S;
  for (let y = 0, j = 0; y < H; y += sh, j++) for (let x = 0, i = 0; x < W; x += sw, i++) {
    g.save(); g.translate(x + (i % 2 ? sw : 0), y + (j % 2 ? sh : 0)); g.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1);
    g.drawImage(img, tx, ty, tw, th, 0, 0, sw, sh); g.restore();
  }

  // 2. base: source below the headroom, seam feathered into the ground
  const [base, b] = make();
  b.drawImage(ground, 0, 0);
  b.drawImage(img, 0, top, W0 * S, H0 * S);
  const seam = b.createLinearGradient(0, top - 2, 0, top + 40 * S);
  seam.addColorStop(0, 'rgba(0,0,0,1)'); seam.addColorStop(1, 'rgba(0,0,0,0)');
  const [band, bd] = make();
  bd.drawImage(ground, 0, 0); bd.globalCompositeOperation = 'destination-in'; bd.fillStyle = seam; bd.fillRect(0, 0, W, H);
  b.drawImage(band, 0, 0);
  const original = make(); original[1].drawImage(base, 0, 0);   // with hair dome, for the lid

  // dome lifted off: ground where the hair top was, soft edge
  const domePath = (ctx, grow = 0) => { ctx.beginPath();
    ctx.ellipse(cx, cy - hry * 0.5, drx + grow, cy - top + 70 * S + grow, 0, Math.PI, 2 * Math.PI); ctx.closePath(); };
  const [dome, dm] = make();
  dm.filter = `blur(${26 * S}px)`; dm.fillStyle = '#000'; domePath(dm, 24 * S);   // wide feather: tile is darker than the glow round the head dm.fill(); dm.filter = 'none';
  dm.globalCompositeOperation = 'source-in'; dm.drawImage(ground, 0, 0);
  b.drawImage(dome, 0, 0);

  // 3. soften
  const [soft, sf] = make();
  sf.filter = `blur(${P.blur}px)`; sf.drawImage(base, 0, 0); sf.filter = 'none';

  // 4. ground mask: burgundy pixels outside the face, smoothed
  const data = b.getImageData(0, 0, W, H).data;
  const [mask, mk] = make();
  const md = mk.createImageData(W, H);
  const [fx, fy, frx, fry] = P.face;
  for (let p = 0, n = 0; p < data.length; p += 4, n++) {
    const x = n % W, y = (n / W) | 0, r = data[p], gg = data[p + 1], bb = data[p + 2];
    const dx = (x / S - fx) / frx, dy = (y / S - E - fy) / fry;
    const isGround = r > 28 && r < 215 && gg < r * 0.42 && bb < r * 0.55 && dx * dx + dy * dy > 1;
    md.data[p + 3] = isGround ? 255 : 0;
  }
  mk.putImageData(md, 0, 0);
  const [groundMask, gm] = make();
  gm.filter = `blur(${7 * S}px)`; gm.drawImage(mask, 0, 0); gm.filter = 'none';
  // harden the blurred mask: alpha > ~0.6 -> 1, ramps off near hair
  const gmd = gm.getImageData(0, 0, W, H);
  for (let p = 3; p < gmd.data.length; p += 4) gmd.data[p] = Math.max(0, Math.min(255, (gmd.data[p] - 150) * 3));
  gm.putImageData(gmd, 0, 0);

  // 5. ripples: broken dry-brush rings spreading from the opening (ideas rippling out)
  const [ripple, rp] = make();
  rp.lineCap = 'butt';
  for (let k = 0; k < P.strokes; k++) {
    const ring = range(320, 1250) * S, start = range(0, Math.PI * 2), span = range(0.3, 0.95) * (k % 4 ? 1 : 1.6);
    const stepLen = 7 * S, steps = Math.max(12, Math.round(span * ring / stepLen)), wobble = range(0.01, 0.035), phase = range(0, 6);
    const width = range(14, 36) * S, hairs = Math.round(range(9, 16)), alpha = range(0.08, 0.22);
    const path = [];
    for (let s = 0; s < steps; s++) { const t = start + span * s / (steps - 1), r = ring * (1 + wobble * Math.sin(t * 5 + phase));
      const x = cx + Math.cos(t) * r, y = cy + Math.sin(t) * r * 0.82; path.push([x, y, t + Math.PI / 2]); }
    for (let h = 0; h < hairs; h++) {
      const off = (h / (hairs - 1 || 1) - 0.5) * width, gap = range(0, 0.35), a = alpha * range(0.35, 1);
      rp.strokeStyle = `rgba(${Math.round(range(235, 255))},${Math.round(range(222, 245))},${Math.round(range(222, 240))},${a.toFixed(3)})`;
      rp.lineWidth = range(1.5, 4) * S;
      const lead = range(0, 0.2), tail = range(0.8, 1);               // bristles start and lift at different points
      for (let s = 1; s < steps; s++) {
        const u = s / (steps - 1); if (u < lead || u > tail || rand() < gap * 0.2) continue;   // dry-brush breaks
        const fade = Math.min(1, (u - lead) * 6, (tail - u) * 6);
        const [x0, y0, a0] = path[s - 1], [x1, y1, a1] = path[s];
        rp.globalAlpha = Math.max(0, fade);
        rp.beginPath(); rp.moveTo(x0 - Math.sin(a0) * off, y0 + Math.cos(a0) * off); rp.lineTo(x1 - Math.sin(a1) * off, y1 + Math.cos(a1) * off); rp.stroke();
      }
      rp.globalAlpha = 1;
    }
  }
  const [rippleSoft, rs] = make();
  rs.filter = `blur(${1.2 * S}px)`; rs.drawImage(ripple, 0, 0); rs.filter = 'none';
  rs.globalCompositeOperation = 'destination-in'; rs.drawImage(groundMask, 0, 0);

  // 6. white pixel flecks: hard squares, some in sprays
  const [fleck, fk] = make();
  const dot = (x, y, size, a) => { fk.fillStyle = `rgba(255,250,246,${a.toFixed(2)})`;
    fk.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(size)), Math.max(1, Math.round(size))); };
  for (let k = 0; k < P.flecks; k++) dot(range(0, W), range(0, H), range(1, 3.4) * S, range(0.45, 1));
  for (let c = 0; c < P.sprays; c++) {
    const x0 = range(0, W), y0 = range(0, H), spread = range(18, 70) * S, count = Math.round(range(12, 45));
    for (let k = 0; k < count; k++) { const rr = spread * Math.sqrt(rand()), aa = range(0, 6.283);
      dot(x0 + Math.cos(aa) * rr, y0 + Math.sin(aa) * rr, range(1, 2.6) * S, range(0.35, 0.95)); }
  }
  fk.globalCompositeOperation = 'destination-in'; fk.drawImage(groundMask, 0, 0);

  // eyes: painted eye white (iris removed) + iris disc, so the page can move the irises (Lina 2026-12-02: eyes follow the ideas)
  const eyes = P.eyes.map((eye) => {
    const pts = eye.opening.map(([x, y]) => [x * S, (y + E) * S]), pad = 3 * S;
    const ex = Math.floor(Math.min(...pts.map((q) => q[0])) - pad), ey = Math.floor(Math.min(...pts.map((q) => q[1])) - pad);
    const ew = Math.ceil(Math.max(...pts.map((q) => q[0])) + pad - ex), eh = Math.ceil(Math.max(...pts.map((q) => q[1])) + pad - ey);
    const white = document.createElement('canvas'); white.width = ew; white.height = eh; const wh = white.getContext('2d');
    wh.beginPath(); pts.forEach(([x, y], k) => k ? wh.lineTo(x - ex, y - ey) : wh.moveTo(x - ex, y - ey)); wh.closePath();
    const sclera = wh.createLinearGradient(0, 0, 0, eh);
    sclera.addColorStop(0, '#76544c'); sclera.addColorStop(0.35, '#c4a69b'); sclera.addColorStop(0.65, '#d3bcb2'); sclera.addColorStop(1, '#b39488');
    wh.fillStyle = sclera; wh.fill();
    const corner = wh.createLinearGradient(0, 0, ew, 0);                  // corners sink into shadow
    corner.addColorStop(0, 'rgba(120,70,60,0.45)'); corner.addColorStop(0.25, 'rgba(120,70,60,0)');
    corner.addColorStop(0.75, 'rgba(120,70,60,0)'); corner.addColorStop(1, 'rgba(120,70,60,0.45)');
    wh.globalCompositeOperation = 'source-atop'; wh.fillStyle = corner; wh.fillRect(0, 0, ew, eh);
    const [ix, iy, ir] = [eye.iris[0] * S, (eye.iris[1] + E) * S, eye.iris[2] * S], size = Math.ceil(2 * ir + 4 * S);
    const iris = document.createElement('canvas'); iris.width = size; iris.height = size; const is = iris.getContext('2d');
    is.filter = `blur(${0.8 * S}px)`; is.beginPath(); is.arc(size / 2, size / 2, ir, 0, Math.PI * 2); is.fill(); is.filter = 'none';
    is.globalCompositeOperation = 'source-in'; is.drawImage(soft, ix - size / 2, iy - size / 2, size, size, 0, 0, size, size);
    // eyelid colours for the blink: skin just above the eye, and the lash line just below the upper lid
    const average = (x, y, w, h) => { const d = sf.getImageData(x, y, w, h).data; const sum = [0, 0, 0];
      for (let k = 0; k < d.length; k += 4) { sum[0] += d[k]; sum[1] += d[k + 1]; sum[2] += d[k + 2]; }
      return sum.map((v) => Math.round(v / (d.length / 4))); };
    const lid = [average(ex + ew * 0.3, ey - 14 * S, ew * 0.4, 6 * S), average(ex + ew * 0.3, ey - 6 * S, ew * 0.4, 4 * S)];
    return { white: white.toDataURL('image/png'), iris: iris.toDataURL('image/png'), box: [ex, ey, ew, eh], lid,
             irisBox: [ix - size / 2 - ex, iy - size / 2 - ey, size], shift: [P.lookX * S / size, P.lookY * S / size] };
  });

  // 7. painting = soft base + ripples + flecks + opening
  const [paint, pt] = make();
  pt.drawImage(soft, 0, 0); pt.drawImage(rippleSoft, 0, 0); pt.drawImage(fleck, 0, 0);

  // opening = sticker peeled off the crown (Lina 2026-12-02: hole too scary, cut too round): slanted uneven torn edge (a folded corner read as a horn: dropped)
  const tear = [], tearSteps = 90, tl = cx - hrx, tr = cx + hrx;
  for (let i = 0; i <= tearSteps; i++) { const u = i / tearSteps;
    tear.push([tl + (tr - tl) * u, cy + (0.5 - u) * hry * 0.9 + Math.sin(u * 7.3 + 1) * 7 * S + Math.sin(u * 17) * 3 * S + range(-2, 2) * S]); }
  const crownH = P.crownH * S, [rightX, rightY] = tear[tearSteps], [leftX, leftY] = tear[0];
  const crown = [];
  for (let i = 0; i <= 60; i++) { const t = Math.PI * i / 60, wob = 1 + Math.sin(t * 5 + 0.6) * 0.03;
    crown.push([cx + Math.cos(t) * hrx * wob, rightY + (leftY - rightY) * i / 60 - Math.sin(t) * crownH * wob]); }
  const region = (ctx) => { ctx.beginPath(); tear.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    crown.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); };

  // the page shows through where the crown tore away: ground above the tear (same tile grid, so seamless)
  const [page, pg] = make(); pg.filter = 'brightness(1.03)'; pg.drawImage(ground, 0, 0); pg.filter = 'none'; pg.drawImage(rippleSoft, 0, 0); pg.drawImage(fleck, 0, 0);
  // removal mask: wide soft area above (tone blends into the glow round the head) + sharp band at the tear
  const [cut, ct] = make();
  const above = (grow, lift) => { ct.beginPath(); tear.forEach(([x, y], i) => i ? ct.lineTo(x, y - lift) : ct.moveTo(x, y - lift));
    ct.lineTo(rightX + grow, rightY - 30 * S); ct.lineTo(rightX + grow, 0); ct.lineTo(leftX - grow, 0); ct.lineTo(leftX - grow, leftY - 30 * S); ct.closePath(); ct.fill(); };
  ct.filter = `blur(${28 * S}px)`; above(40 * S, 28 * S);
  ct.filter = `blur(${4 * S}px)`; above(-hrx * 0.15, 0); ct.filter = 'none';
  ct.globalCompositeOperation = 'source-in'; ct.drawImage(page, 0, 0);
  pt.drawImage(cut, 0, 0);
  // the torn sticker edge casts a soft shadow onto the page
  pt.save(); pt.filter = `blur(${6 * S}px)`; pt.strokeStyle = 'rgba(25,3,8,0.45)'; pt.lineWidth = 8 * S;
  pt.beginPath(); tear.forEach(([x, y], i) => i ? pt.lineTo(x, y - 2 * S) : pt.moveTo(x, y - 2 * S)); pt.stroke(); pt.restore();
  // torn paper core: thin white fibrous band on the sticker side
  pt.beginPath(); tear.forEach(([x, y], i) => i ? pt.lineTo(x, y) : pt.moveTo(x, y));
  for (let i = tear.length - 1; i >= 0; i--) pt.lineTo(tear[i][0], tear[i][1] + range(2.5, 7) * S);
  pt.closePath(); pt.fillStyle = '#fffaf4'; pt.fill();
  // 8. lid: the peeled crown, die-cut white border
  const [lid, ld] = make();
  ld.save(); region(ld); ld.clip(); ld.filter = `blur(${P.blur}px)`; ld.drawImage(original[0], 0, 0); ld.filter = 'none'; ld.restore();
  ld.lineJoin = 'round'; ld.strokeStyle = '#fffaf4'; ld.lineWidth = 5 * S; region(ld); ld.stroke();
  const lx = Math.floor(cx - hrx - 16 * S), ly = Math.floor(rightY - crownH * 1.05 - 16 * S);
  const lw = Math.ceil(2 * hrx + 32 * S), lh = Math.ceil(Math.max(...tear.map(([, y]) => y)) + 16 * S - ly);
  const crop = document.createElement('canvas');
  crop.width = lw; crop.height = lh; crop.getContext('2d').drawImage(lid, lx, ly, lw, lh, 0, 0, lw, lh);

  return { painting: paint.toDataURL('image/jpeg', 0.84), lid: crop.toDataURL('image/png'),
           width: W, height: H, lidBox: [lx, ly, lw, lh], eyes, opening: [cx, (rightY + leftY) / 2 - 20 * S] };
}
'''


def main() -> None:
    from playwright.sync_api import sync_playwright

    src = 'data:image/png;base64,' + base64.b64encode(SOURCE.read_bytes()).decode()
    params = {'scale': SCALE, 'extend': EXTEND, 'blur': BLUR, 'cutX': CUT_X, 'cutY': CUT_Y, 'holeRx': HOLE_RX,
              'holeRy': HOLE_RY, 'domeRx': DOME_RX, 'crownH': CROWN_H, 'tile': TILE, 'face': FACE, 'seed': SEED,
              'eyes': json.loads((ROOT / 'art' / 'eyes-b.json').read_text()), 'lookX': LOOK_X, 'lookY': LOOK_Y,
              'strokes': 60, 'flecks': 2600, 'sprays': 40}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page()
        result = page.evaluate(JS, {'src': src, 'P': params})
        browser.close()
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'painting.jpg').write_bytes(base64.b64decode(result['painting'].split(',', 1)[1]))
    (OUT / 'lid.png').write_bytes(base64.b64decode(result['lid'].split(',', 1)[1]))
    width, height = result['width'], result['height']
    x, y, w, h = result['lidBox']
    ox, oy = result['opening']
    data = {'ratio': round(height / width, 5), 'openX': round(ox / width, 5), 'openY': round(oy / height, 5),
            'lid': {'left': round(x / width, 5), 'top': round(y / height, 5), 'width': round(w / width, 5), 'height': round(h / height, 5)},
            'lidPixels': [w, h], 'paintingPixels': [width, height], 'eyes': []}
    for index, eye in enumerate(result['eyes']):
        (OUT / f'eye-{index}-white.png').write_bytes(base64.b64decode(eye['white'].split(',', 1)[1]))
        (OUT / f'eye-{index}-iris.png').write_bytes(base64.b64decode(eye['iris'].split(',', 1)[1]))
        ex, ey, ew, eh = eye['box']
        ix, iy, size = eye['irisBox']
        data['eyes'].append({'left': round(ex / width, 5), 'top': round(ey / height, 5), 'width': round(ew / width, 5), 'height': round(eh / height, 5),
                             'iris': {'left': round(ix / ew, 4), 'top': round(iy / eh, 4), 'width': round(size / ew, 4), 'height': round(size / eh, 4)},
                             'shiftX': round(eye['shift'][0], 4), 'shiftY': round(eye['shift'][1], 4),
                             'lidTop': 'rgb({},{},{})'.format(*eye['lid'][0]), 'lidBottom': 'rgb({},{},{})'.format(*eye['lid'][1])})
    (ROOT / 'src' / 'lib' / 'v2' / 'portrait-b.json').write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(data))


if __name__ == '__main__':
    main()
