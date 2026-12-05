// Painted procedural textures (hand-painted cartoon look like the refs: bricks, planks, panels, fabric, grunge).
// tex('brick', [rx, ry]) -> cached THREE.CanvasTexture with repeat.
import * as THREE from 'three';

const rr = (s: number) => {
  const x = Math.sin(s * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const hex = (c: string, k: number, j = 0) => {
  const col = new THREE.Color(c);
  col.offsetHSL(0, 0, j);
  col.multiplyScalar(k);
  return `#${col.getHexString()}`;
};

// soft painterly noise blotches over the whole canvas
const grunge = (g: CanvasRenderingContext2D, W: number, H: number, n: number, dark = 0.06, light = 0.05, seed = 1) => {
  for (let i = 0; i < n; i++) {
    const x = rr(i * 3.1 + seed) * W, y = rr(i * 7.7 + seed) * H, r = 6 + rr(i * 1.3 + seed) * 40;
    g.fillStyle = rr(i + seed * 9) > 0.5 ? `rgba(40,20,60,${dark * rr(i * 2.2)})` : `rgba(255,250,235,${light * rr(i * 4.4)})`;
    g.beginPath();
    g.ellipse(x, y, r, r * (0.4 + rr(i * 5.5) * 0.6), rr(i) * 3, 0, Math.PI * 2);
    g.fill();
  }
};
// fine specks
const specks = (g: CanvasRenderingContext2D, W: number, H: number, n: number, col: string, seed = 2) => {
  g.fillStyle = col;
  for (let i = 0; i < n; i++) g.fillRect(rr(i * 2.7 + seed) * W, rr(i * 5.3 + seed) * H, 1 + rr(i) * 2, 1 + rr(i * 3) * 2);
};

type Drawer = (g: CanvasRenderingContext2D, W: number, H: number, c: string) => void;
const D: Record<string, [number, number, string, Drawer]> = {
  // red-orange painted bricks with dark mortar strokes
  brick: [512, 512, '#c4623a', (g, W, H, c) => {
    g.fillStyle = '#5a2e22';
    g.fillRect(0, 0, W, H);
    const rows = 10, cols = 4, bh = H / rows, bw = W / cols;
    for (let r = 0; r < rows; r++)
      for (let k = -1; k < cols; k++) {
        const x = k * bw + (r % 2 ? bw / 2 : 0) + (rr(r * 5 + k) - 0.5) * 4, y = r * bh;
        const v = rr(r * 13 + k * 7);
        const pale = v > 0.86, dark = v < 0.14;
        g.fillStyle = pale ? hex(c, 1.25, 0.12) : dark ? hex(c, 0.68) : hex(c, 0.86 + rr(r + k * 3) * 0.26, (rr(r * 2 + k) - 0.5) * 0.06);
        g.beginPath();
        g.roundRect(x + 4, y + 4, bw - 8 - rr(k + r) * 4, bh - 8, 5);
        g.fill();
        // painted light strokes on top edge, shade at the bottom
        g.fillStyle = 'rgba(255,225,190,0.28)';
        g.fillRect(x + 8, y + 6, (bw - 20) * (0.4 + rr(r * k) * 0.6), 5);
        g.fillStyle = 'rgba(70,25,20,0.3)';
        g.fillRect(x + 6, y + bh - 13, bw - 14, 6);
        // chips
        if (rr(r * 31 + k) > 0.7) {
          g.fillStyle = 'rgba(240,200,160,0.5)';
          g.beginPath();
          g.ellipse(x + bw * rr(k * 9 + r), y + bh * 0.5, 7, 4, 0.4, 0, 7);
          g.fill();
        }
      }
    grunge(g, W, H, 120, 0.16, 0.1, 4);
  }],
  // wooden planks (crates, floors) with grain
  planks: [512, 512, '#a8834e', (g, W, H, c) => {
    const n = 5, ph = H / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = hex(c, 0.88 + rr(i * 3) * 0.22);
      g.fillRect(0, i * ph, W, ph);
      g.strokeStyle = 'rgba(70,45,20,0.35)';
      g.lineWidth = 2;
      for (let k = 0; k < 7; k++) {
        const y = i * ph + 8 + rr(i * 10 + k) * (ph - 16);
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= W; x += 32) g.lineTo(x, y + Math.sin(x / 60 + k + i) * 3);
        g.stroke();
      }
      g.fillStyle = 'rgba(40,25,15,0.8)';
      g.fillRect(0, i * ph, W, 4);
      [0.2, 0.8].forEach((u) => {
        g.beginPath();
        g.arc(W * u, i * ph + ph / 2, 4, 0, 7);
        g.fill();
      });
    }
    grunge(g, W, H, 50, 0.1, 0.06, 7);
  }],
  // painted metal panels with rivets (aircraft skin, hangar, tank)
  panel: [512, 512, '#e9e6de', (g, W, H, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    const pw = W / 2, ph = H / 2;
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        g.fillStyle = hex(c, 0.97 + rr(i * 5 + j) * 0.05);
        g.fillRect(i * pw + 2, j * ph + 2, pw - 4, ph - 4);
        g.strokeStyle = 'rgba(60,60,90,0.35)';
        g.lineWidth = 3;
        g.strokeRect(i * pw + 2, j * ph + 2, pw - 4, ph - 4);
        g.fillStyle = 'rgba(60,60,90,0.45)';
        for (let t = 12; t < pw; t += 26) {
          [[i * pw + t, j * ph + 10], [i * pw + t, j * ph + ph - 10], [i * pw + 10, j * ph + t], [i * pw + pw - 10, j * ph + t]].forEach(([x, y]) => {
            g.beginPath();
            g.arc(x, y, 2.6, 0, 7);
            g.fill();
          });
        }
      }
    grunge(g, W, H, 70, 0.06, 0.08, 3);
  }],
  // corrugated hangar / warehouse wall
  corrugated: [512, 512, '#8fa3b4', (g, W, H, c) => {
    for (let x = 0; x < W; x += 32) {
      const grd = g.createLinearGradient(x, 0, x + 32, 0);
      grd.addColorStop(0, hex(c, 0.78));
      grd.addColorStop(0.5, hex(c, 1.08));
      grd.addColorStop(1, hex(c, 0.78));
      g.fillStyle = grd;
      g.fillRect(x, 0, 32, H);
    }
    g.fillStyle = 'rgba(30,30,50,0.4)';
    g.fillRect(0, H / 2 - 3, W, 6);
    grunge(g, W, H, 80, 0.12, 0.05, 8);
  }],
  // concrete floor with tiles seams and stains
  concrete: [512, 512, '#b8b2a6', (g, W, H, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    grunge(g, W, H, 160, 0.1, 0.1, 5);
    specks(g, W, H, 900, 'rgba(60,50,40,0.25)');
    g.strokeStyle = 'rgba(70,60,60,0.35)';
    g.lineWidth = 3;
    g.strokeRect(0, 0, W, H);
  }],
  // airliner carpet with small pattern
  carpet: [256, 256, '#3b4f86', (g, W, H, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    specks(g, W, H, 1500, 'rgba(255,255,255,0.08)');
    g.fillStyle = hex(c, 1.25);
    for (let y = 16; y < H; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < W; x += 32) g.fillRect(x, y, 5, 5);
  }],
  // seat fabric with stitched panels
  fabric: [256, 256, '#2e4a8a', (g, W, H, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    specks(g, W, H, 1600, 'rgba(255,255,255,0.07)');
    specks(g, W, H, 1600, 'rgba(0,0,30,0.12)', 9);
    g.strokeStyle = 'rgba(0,0,30,0.35)';
    g.setLineDash([6, 5]);
    g.lineWidth = 2;
    [W / 3, (2 * W) / 3].forEach((x) => {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    });
  }],
  // ceiling / plastic interior panel
  plastic: [256, 256, '#efe9dc', (g, W, H, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    grunge(g, W, H, 40, 0.04, 0.05, 11);
    specks(g, W, H, 300, 'rgba(80,70,60,0.12)');
  }],
  // water surface (tank) with caustic lines
  water: [512, 512, '#5aa7d6', (g, W, H, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = 3;
    for (let k = 0; k < 26; k++) {
      g.beginPath();
      const y0 = rr(k) * H;
      for (let x = 0; x <= W; x += 16) g.lineTo(x, y0 + Math.sin(x / 40 + k) * 10);
      g.stroke();
    }
  }],
  // generic painted wall (subtle blotches)
  paint: [256, 256, '#d8cdb8', (g, W, H, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    grunge(g, W, H, 70, 0.06, 0.07, 13);
  }],
  // asphalt / tarmac
  tarmac: [512, 512, '#6c6f78', (g, W, H, c) => {
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    specks(g, W, H, 3000, 'rgba(255,255,255,0.08)');
    specks(g, W, H, 3000, 'rgba(0,0,0,0.12)', 7);
    grunge(g, W, H, 60, 0.12, 0.04, 2);
  }],
};

const cache = new Map<string, THREE.CanvasTexture>();
export const tex = (kind: keyof typeof D | string, rep: [number, number] = [1, 1], color?: string) => {
  const key = `${kind}_${rep}_${color ?? ''}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const [W, H, c0, draw] = D[kind];
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  draw(g, W, H, color ?? c0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
};

// canvas with text/signage drawn by a callback (signs, screens, newspapers)
export const canvasTex = (key: string, W: number, H: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
};
