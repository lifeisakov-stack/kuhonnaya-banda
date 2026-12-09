# «Чужая земля», серия 1 «Шар унесло». Герои — вырезки из листов персонажей (sprites/),
# фоны рисуются здесь в том же стиле (тушь + плоский цвет + кремовая бумага).
# Запуск: python3 render_ep1.py  (WORK=папка, по умолчанию work/) -> work/ep1_720p.mp4; ONLY=3,5 — черновик отдельных кадров
import os, sys, math, random, json, subprocess, shutil
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from concurrent.futures import ProcessPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../kuhonnaya-banda/grafika"))
import anim  # звуки и музыка из движка «Кухонной банды»

W, H = 720, 1280          # кадр
WW, WH = 1080, 1920       # мир (координаты сцен)
K = 1.5                   # во сколько раз фоны детальнее мира
FPS, SR = 30, 24000
WORK = os.environ.get("WORK", os.path.join(HERE, "work"))
AUD = os.path.join(HERE, "audio")
FONT = os.path.join(HERE, "fonts/Neucha.ttf")
INK = (34, 28, 26)
COL = {"alina": (255, 214, 92), "kito": (255, 170, 60), "amani": (240, 90, 70)}

# ------------------------------------------------------------------ рисование «от руки»
def wob(pts, amp=2.5, seed=0):
    r = random.Random(seed)
    return [(x + r.uniform(-amp, amp), y + r.uniform(-amp, amp)) for x, y in pts]

def blob(cx, cy, rx, ry, n=40, amp=0.06, seed=1):
    r = random.Random(seed)
    ph = [r.uniform(0, 6.28) for _ in range(3)]
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = 1 + amp * (math.sin(3 * a + ph[0]) + 0.6 * math.sin(5 * a + ph[1]) + 0.4 * math.sin(7 * a + ph[2]))
        out.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    return out

def poly(d, pts, fill, w=5, seed=0):
    p = [(x * K, y * K) for x, y in wob(pts, 1.6, seed)]
    d.polygon(p, fill=fill)
    d.line(p + [p[0]], fill=INK, width=int(w * K), joint="curve")

def line(d, pts, w=4, col=INK, seed=0):
    p = [(x * K, y * K) for x, y in wob(pts, 1.2, seed)]
    d.line(p, fill=col, width=int(w * K), joint="curve")

def vgrad(top, bot, w, h):
    t = np.linspace(0, 1, h)[:, None, None]
    a = np.array(top)[None, None] * (1 - t) + np.array(bot)[None, None] * t
    return Image.fromarray(np.repeat(a, w, 1).astype(np.uint8), "RGB")

def paper(img, strength=10, seed=3):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, 1, (img.height // 3, img.width // 3)).astype(np.float32)
    n = np.array(Image.fromarray(((n * 40) + 128).clip(0, 255).astype(np.uint8)).resize(img.size, Image.BILINEAR)).astype(np.float32)
    a = np.asarray(img).astype(np.float32)
    a[..., :3] += ((n - 128) / 128 * strength)[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), img.mode)

def cloud(d, cx, cy, s, col=(255, 250, 238), seed=0):
    r = random.Random(seed)
    parts = [(cx + dx * s, cy + dy * s, rr * s) for dx, dy, rr in [(-60, 10, 45), (-15, -20, 60), (45, 0, 50), (90, 18, 35), (0, 25, 55)]]
    for x, y, rr in parts:
        p = [(px * K, py * K) for px, py in blob(x, y, rr, rr * 0.8, 30, 0.04, r.randint(0, 99))]
        d.polygon(p, fill=INK)
    for x, y, rr in parts:
        p = [(px * K, py * K) for px, py in blob(x, y, rr - 4, rr * 0.8 - 4, 30, 0.04, r.randint(0, 99))]
        d.polygon(p, fill=col)

def grass_tuft(d, x, y, h, col=(214, 170, 70), seed=0, w=4):
    r = random.Random(seed)
    for i in range(7):
        bx = x + (i - 3) * h * 0.09
        tx = bx + r.uniform(-0.35, 0.35) * h
        ty = y - h * r.uniform(0.6, 1.0)
        p = [(bx - h * 0.05, y), (tx, ty), (bx + h * 0.05, y)]
        poly(d, p, col, w, seed + i)

def acacia(d, x, ground, s=1.0, seed=0):
    tr = (128, 84, 52)
    poly(d, [(x - 28 * s, ground), (x - 12 * s, ground - 330 * s), (x - 120 * s, ground - 520 * s), (x - 95 * s, ground - 540 * s),
             (x + 2 * s, ground - 380 * s), (x + 100 * s, ground - 560 * s), (x + 125 * s, ground - 545 * s), (x + 20 * s, ground - 330 * s),
             (x + 30 * s, ground)], tr, 6, seed)
    for i, (cx, cy, rx, ry) in enumerate([(x - 150 * s, ground - 590 * s, 230 * s, 70 * s), (x + 130 * s, ground - 610 * s, 250 * s, 75 * s),
                                          (x, ground - 650 * s, 300 * s, 80 * s)]):
        p = [(px * K, py * K) for px, py in blob(cx, cy, rx, ry, 50, 0.08, seed + i)]
        d.polygon(p, fill=(78, 128, 64)); d.line(p + [p[0]], fill=INK, width=int(6 * K))
    r = random.Random(seed)
    for _ in range(40):
        cx = x + r.uniform(-330, 330) * s; cy = ground - r.uniform(590, 690) * s
        line(d, [(cx, cy), (cx + 18 * s, cy - 6 * s)], 3, (120, 170, 90), r.randint(0, 999))

def savanna(sky_top, sky_bot, sun=None, hills=(196, 150, 160), ground_col=(226, 180, 96), tree=True, seed=0, tree_x=700, horizon=1180):
    img = vgrad(sky_top, sky_bot, int(WW * K), int(WH * K)).convert("RGBA")
    d = ImageDraw.Draw(img)
    if sun:
        x, y, r, c = sun
        p = [(px * K, py * K) for px, py in blob(x, y, r, r, 50, 0.01, 5)]
        d.polygon(p, fill=c); d.line(p + [p[0]], fill=INK, width=int(5 * K))
    for i, cx in enumerate([150, 520, 900]):
        cloud(d, cx, 260 + 120 * (i % 2), 1.0 + 0.2 * (i % 2), seed=seed + i)
    hp = [(0, horizon)] + [(x, horizon - 90 - 60 * math.sin(x / 170 + seed)) for x in range(0, WW + 60, 60)] + [(WW, horizon)]
    poly(d, hp, hills, 5, seed + 7)
    poly(d, [(-10, horizon), (WW + 10, horizon), (WW + 10, WH + 10), (-10, WH + 10)], ground_col, 5, seed + 8)
    r = random.Random(seed)
    for _ in range(60):
        x = r.uniform(0, WW); y = r.uniform(horizon + 30, WH)
        line(d, [(x, y), (x + 8, y - 22 - (y - horizon) * 0.03)], 3, (170, 128, 60), r.randint(0, 9999))
    if tree:
        acacia(d, tree_x, horizon + 170, 1.15, seed + 3)
    return paper(img)

# ------------------------------------------------------------------ спрайты
_SP = {}
def sp(name):
    if name not in _SP:
        _SP[name] = Image.open(os.path.join(HERE, "sprites", name + ".png")).convert("RGBA")
    return _SP[name]

def crop_rel(name, y0, y1):
    key = f"{name}@{y0}-{y1}"
    if key not in _SP:
        im = sp(name)
        _SP[key] = im.crop((0, int(im.height * y0), im.width, int(im.height * y1)))
    return _SP[key]

def tint(img, mul):
    a = np.asarray(img).astype(np.float32)
    a[..., :3] *= np.array(mul)[None, None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), img.mode)

# ------------------------------------------------------------------ сцена / камера
def ease(x):
    x = min(1, max(0, x)); return x * x * (3 - 2 * x)

def cam_at(keys, p):
    if p <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if p <= b[0]:
            u = ease((p - a[0]) / max(1e-6, b[0] - a[0]))
            return tuple(x + (y - x) * u for x, y in zip(a[1:], b[1:]))
    return keys[-1][1:]

class Frame:
    """кадр с камерой: мировые координаты -> пиксели"""
    def __init__(self, bg, cam, shake=0, t=0):
        cx, cy, z = cam
        if shake:
            cx += shake * math.sin(t * 61); cy += shake * math.cos(t * 47)
        z = max(1.0, z); vw0, vh0 = WW / z, WH / z
        cx = min(max(cx, vw0 / 2), WW - vw0 / 2); cy = min(max(cy, vh0 / 2), WH - vh0 / 2)
        self.s = W / WW * z
        self.cx, self.cy = cx, cy
        vw, vh = WW / z, WH / z
        x0, y0 = (cx - vw / 2) * K, (cy - vh / 2) * K
        self.img = bg.transform((W, H), Image.AFFINE, (vw * K / W, 0, x0, 0, vh * K / H, y0), Image.BILINEAR).convert("RGBA")
        self.d = ImageDraw.Draw(self.img)

    def P(self, x, y):
        return ((x - self.cx) * self.s + W / 2, (y - self.cy) * self.s + H / 2)

    def put(self, img, x, y, h, rot=0, flip=False, anchor="bottom", sx=1.0, sy=1.0, alpha=1.0, mul=None):
        hh = h * self.s * sy
        ww = img.width * hh / img.height * sx / sy
        if hh < 2 or ww < 2: return
        im = img.resize((max(1, int(ww)), max(1, int(hh))), Image.LANCZOS)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if mul: im = tint(im, mul)
        if alpha < 1:
            a = im.getchannel("A").point(lambda v: int(v * alpha)); im.putalpha(a)
        px, py = self.P(x, y)
        if anchor == "bottom": ox, oy = im.width / 2, im.height
        else: ox, oy = im.width / 2, im.height / 2
        if rot:
            big = Image.new("RGBA", (im.width * 3, im.height * 3), (0, 0, 0, 0))
            big.paste(im, (im.width, im.height))
            big = big.rotate(rot, resample=Image.BICUBIC, center=(im.width + ox, im.height + oy))
            self._paste(big, int(px - im.width - ox), int(py - im.height - oy))
        else:
            self._paste(im, int(px - ox), int(py - oy))

    def _paste(self, im, x, y):
        self.img.paste(im, (x, y), im)

    def wpoly(self, pts, fill, w=5, seed=0):
        p = [self.P(*q) for q in wob(pts, 1.4, seed)]
        self.d.polygon(p, fill=fill)
        if w: self.d.line(p + [p[0]], fill=INK, width=max(1, int(w * self.s)), joint="curve")

    def wline(self, pts, w=4, col=INK, seed=0):
        p = [self.P(*q) for q in wob(pts, 1.0, seed)]
        self.d.line(p, fill=col, width=max(1, int(w * self.s)), joint="curve")

# ------------------------------------------------------------------ предметы
def balloon(F, x, y, s, t, alina_head=None, talk=False):
    """y — низ корзины"""
    sway = 4 * math.sin(t * 2.2)
    bx, by = x + sway, y
    # шар
    top = by - 560 * s
    cxb, cyb, R = bx, top + 230 * s, 230 * s
    pts = [(cxb + R * math.cos(a) * (1 - 0.18 * max(0, math.sin(a))), cyb + R * math.sin(a) * (1.08 if math.sin(a) > 0 else 1) + (85 * s if math.sin(a) > 0.6 else 0) * (math.sin(a) - 0.6) / 0.4)
           for a in np.linspace(0, 2 * math.pi, 60, endpoint=False)]
    F.wpoly(pts, (233, 76, 60), 6, 11)
    cols = [(255, 214, 92), (255, 246, 228)]
    for k, off in enumerate([-0.55, 0.0, 0.55]):
        stripe = []
        for a in np.linspace(-math.pi / 2, math.pi / 2 + 0.85, 26):
            yy = cyb + R * math.sin(a)
            xx = cxb + off * R * math.cos(a) * 0.95
            stripe.append((xx - 30 * s * math.cos(a), yy))
        for a in np.linspace(math.pi / 2 + 0.85, -math.pi / 2, 26):
            yy = cyb + R * math.sin(a)
            xx = cxb + off * R * math.cos(a) * 0.95
            stripe.append((xx + 30 * s * math.cos(a), yy))
        F.wpoly(stripe, cols[k % 2], 3, 20 + k)
    # верёвки
    for dx in (-70, 70):
        F.wline([(cxb + dx * 1.4 * s, cyb + R * 1.02), (bx + dx * s, by - 120 * s)], 4, INK, 31)
    # Алина в корзине
    if alina_head:
        F.put(crop_rel("alina_front", 0, 0.55), bx - 10 * s, by - 70 * s, 300 * s)
    # корзина
    F.wpoly([(bx - 95 * s, by - 140 * s), (bx + 95 * s, by - 140 * s), (bx + 80 * s, by), (bx - 80 * s, by)], (176, 124, 70), 6, 41)
    for i in range(5):
        yy = by - 120 * s + i * 26 * s
        F.wline([(bx - 88 * s + i * 2, yy), (bx + 88 * s - i * 2, yy)], 2, (120, 80, 44), 50 + i)
    F.wpoly([(bx - 105 * s, by - 160 * s), (bx + 105 * s, by - 160 * s), (bx + 105 * s, by - 132 * s), (bx - 105 * s, by - 132 * s)], (140, 96, 54), 5, 49)

def grass_pile(F, x, y, s, seed=0):
    F.wpoly(blob(x, y - 60 * s, 210 * s, 85 * s, 40, 0.07, seed)[20:] + [(x + 220 * s, y), (x - 220 * s, y)], (232, 196, 100), 5, seed)
    r = random.Random(seed)
    for i in range(26):
        a = r.uniform(math.pi * 1.05, math.pi * 1.95); rr = r.uniform(0.6, 1.0)
        x0 = x + math.cos(a) * 200 * s * rr; y0 = y - 50 * s + math.sin(a) * 90 * s * rr
        F.wline([(x0, y0), (x0 + r.uniform(-40, 40) * s, y0 - r.uniform(15, 45) * s)], 3, (170, 128, 50), seed + i)

def leaves_front(F, x, y, s, seed=0):
    for i, (dx, dy, rx, ry) in enumerate([(-120, 10, 170, 90), (110, -10, 180, 95), (0, 40, 230, 100), (-30, -40, 150, 70)]):
        F.wpoly(blob(x + dx * s, y + dy * s, rx * s, ry * s, 40, 0.1, seed + i), (78, 128, 64) if i % 2 else (92, 146, 72), 6, seed + i)
    r = random.Random(seed)
    for i in range(24):
        cx = x + r.uniform(-260, 260) * s; cy = y + r.uniform(-70, 90) * s
        F.wline([(cx, cy), (cx + 22 * s, cy - 8 * s)], 3, (130, 180, 100), seed + 40 + i)

def tall_grass(F, y, s=1.0, seed=0, col=(206, 160, 66), xs=None, mul=None):
    r = random.Random(seed)
    xs = xs if xs is not None else range(-60, WW + 80, 70)
    c = col if not mul else tuple(int(v * m) for v, m in zip(col, mul))
    for i, x in enumerate(xs):
        h = r.uniform(220, 320) * s
        for j in range(5):
            bx = x + (j - 2) * 14 * s
            tx = bx + r.uniform(-60, 60) * s
            F.wpoly([(bx - 9 * s, y + 10), (tx, y - h * r.uniform(0.7, 1.0)), (bx + 9 * s, y + 10)], c, 4, seed + i * 7 + j)

def phone(F, x, y, s, rot=0):
    pts = [(-18, -32), (18, -32), (18, 32), (-18, 32)]
    c, sn = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    P = [(x + (px * c - py * sn) * s, y + (px * sn + py * c) * s) for px, py in pts]
    F.wpoly(P, (40, 44, 56), 4, 7)
    P2 = [(x + (px * c - py * sn) * s * 0.75, y + (px * sn + py * c) * s * 0.8) for px, py in pts]
    F.wpoly(P2, (120, 190, 240), 0, 8)

def motion_lines(F, x, y, s, n=6, seed=0, vertical=True):
    r = random.Random(seed)
    for i in range(n):
        ox = r.uniform(-120, 120) * s; oy = r.uniform(-40, 40) * s
        if vertical: F.wline([(x + ox, y + oy - 40 * s), (x + ox, y + oy - 160 * s)], 4, INK, seed + i)
        else: F.wline([(x + ox - 40 * s, y + oy), (x + ox - 200 * s, y + oy)], 4, INK, seed + i)

def lion_eyes(F, x, y, s, glow=1.0):
    for dx in (-38, 38):
        cx, cy = x + dx * s, y
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        od.ellipse([*F.P(cx - 50 * s, cy - 30 * s), *F.P(cx + 50 * s, cy + 30 * s)], fill=(255, 210, 60, int(110 * glow)))
        F.img.alpha_composite(ov.filter(ImageFilter.GaussianBlur(14 * s)))
        F.wpoly(blob(cx, cy, 24 * s, 13 * s, 24, 0.02, 3), (255, 222, 70), 4, 3)
        F.wpoly(blob(cx, cy, 5 * s, 12 * s, 16, 0.02, 4), INK, 0, 4)

def poof(F, x, y, s, p, seed=0):
    r = random.Random(seed)
    for i in range(9):
        a = r.uniform(0, 6.28); dist = 60 + 220 * p
        rr = (60 - 45 * p) * s
        if rr <= 2: continue
        F.wpoly(blob(x + math.cos(a) * dist * s, y - 40 * s + math.sin(a) * dist * 0.5 * s, rr, rr, 20, 0.08, seed + i), (245, 232, 200), 3, seed + i)

def rain(F, t, n=60, seed=0):
    r = random.Random(seed)
    for i in range(n):
        x = (r.uniform(0, W) + t * 900) % (W + 200) - 100
        y = (r.uniform(0, H) + t * 1800 + i * 37) % (H + 100) - 50
        F.d.line([(x, y), (x - 14, y + 34)], fill=(220, 230, 255, 160), width=3)

# ------------------------------------------------------------------ аудио
def load_line(n):
    a, sr = sf.read(os.path.join(AUD, n + ".wav"), dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    if sr != SR:
        import scipy.signal as ss
        a = ss.resample_poly(a, SR, sr).astype(np.float32)
    env = np.abs(a); thr = max(0.02, env.max() * 0.04); idx = np.where(env > thr)[0]
    if len(idx): a = a[max(0, idx[0] - 600): idx[-1] + 1500]
    return a / max(0.05, np.abs(a).max()) * 0.85

def noise(dur, lo=None, hi=None, vol=0.3, seed=0):
    import scipy.signal as ss
    n = np.random.default_rng(seed).normal(0, 1, int(SR * dur)).astype(np.float32)
    if lo and hi: b, a = ss.butter(2, [lo / (SR / 2), hi / (SR / 2)], "band")
    elif hi: b, a = ss.butter(2, hi / (SR / 2), "low")
    elif lo: b, a = ss.butter(2, lo / (SR / 2), "high")
    else: return n * vol
    n = ss.lfilter(b, a, n)
    return (n / max(1e-6, np.abs(n).max()) * vol).astype(np.float32)

def env(clip, att=0.02, rel=None):
    n = len(clip); e = np.ones(n, np.float32)
    k = int(SR * att); e[:k] = np.linspace(0, 1, k)
    if rel is None: rel = n / SR * 0.6
    r = int(SR * rel); e[-r:] *= np.linspace(1, 0, r) ** 2
    return clip * e

def thunder(seed=0):
    c = noise(2.6, hi=180, vol=0.9, seed=seed); t = np.linspace(0, 1, len(c))
    return (c * np.exp(-t * 3) * (1 + 0.5 * np.sin(t * 40))).astype(np.float32)

def wind(dur, vol=0.25, seed=1):
    c = noise(dur, 200, 900, 1.0, seed); t = np.arange(len(c)) / SR
    return env(c * (0.5 + 0.5 * np.sin(t * 1.7) ** 2) * vol, 0.4, 0.6)

def thud():
    c = noise(0.5, hi=120, vol=1.0, seed=5); t = np.linspace(0, 1, len(c))
    out = (c * np.exp(-t * 9)).astype(np.float32); hi = env(noise(0.4, 2000, 7000, 0.25, 6), 0.005, 0.35)
    out[:len(hi)] += hi
    return out

def rustle(dur=0.8):
    return env(noise(dur, 2500, 8000, 0.25, 9), 0.02, dur * 0.7)

def growl(dur=1.8, vol=0.8):
    c = noise(dur, 40, 260, 1.0, 12); t = np.arange(len(c)) / SR
    return env(c * (0.6 + 0.4 * np.sin(2 * math.pi * 23 * t)) * vol, 0.25, 0.6)

def rms_track(a):
    hop = SR // FPS; n = int(math.ceil(len(a) / hop))
    r = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-9) for i in range(n)])
    return r / max(1e-6, r.max())

# ------------------------------------------------------------------ субтитры
def subtitle(img, text, hi, col, y=1010):
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 58)
    words = text.split(); lines, cur = [], []
    for i, w in enumerate(words):
        test = " ".join(x for x, _ in cur + [(w, i)])
        if d.textlength(test, font=f) > W - 90 and cur:
            lines.append(cur); cur = []
        cur.append((w, i))
    lines.append(cur)
    yy = y - (len(lines) - 1) * 70
    for ln in lines:
        tw = d.textlength(" ".join(w for w, _ in ln), font=f); x = (W - tw) / 2
        for w, i in ln:
            c = col if i == hi else (255, 255, 255)
            d.text((x, yy), w, font=f, fill=c, stroke_width=6, stroke_fill=INK)
            x += d.textlength(w + " ", font=f)
        yy += 70

def word_times(text, start, speech):
    ws = text.split(); wts = [max(2, len(w.strip(".,!?…—-"))) + 1.5 for w in ws]
    tot = sum(wts); t, out = start, []
    for w in wts:
        out.append(t); t += speech * w / tot
    return out

def title_card(img, big, small, p):
    d = ImageDraw.Draw(img)
    fb = ImageFont.truetype(FONT, 104); fs = ImageFont.truetype(FONT, 52)
    a = min(1, p * 4)
    y = 200 - 40 * (1 - ease(a))
    tw = d.textlength(big, font=fb)
    d.text(((W - tw) / 2, y), big, font=fb, fill=(255, 246, 228), stroke_width=8, stroke_fill=INK)
    tw = d.textlength(small, font=fs)
    d.text(((W - tw) / 2, y + 120), small, font=fs, fill=(255, 214, 92), stroke_width=5, stroke_fill=INK)

# ------------------------------------------------------------------ фоны
_BG = {}
def bg(name):
    if name not in _BG:
        if name == "sky":
            _BG[name] = savanna((132, 196, 232), (255, 228, 186), sun=(860, 520, 90, (255, 236, 150)), tree=False, horizon=1760, seed=1)
        elif name == "storm":
            _BG[name] = savanna((62, 62, 98), (150, 126, 146), hills=(96, 84, 110), ground_col=(150, 120, 80), tree=False, horizon=1760, seed=2)
        elif name == "sunset":
            _BG[name] = savanna((255, 164, 110), (255, 228, 168), sun=(260, 900, 120, (255, 238, 160)), seed=3)
        elif name == "dusk":
            _BG[name] = savanna((34, 34, 82), (136, 80, 112), sun=None, hills=(70, 56, 92), ground_col=(112, 84, 70), seed=3)
        elif name == "paper":
            _BG[name] = paper(Image.new("RGBA", (int(WW * K), int(WH * K)), (252, 244, 224, 255)), 6)
    return _BG[name]

DUSK = (0.62, 0.58, 0.86)

BODY = {"alina": (0.30, 0.56, 0.86, 0.34), "kito": (0.36, 0.72, 0.95, 0.36), "amani": (0.26, 0.62, 1.05, 0.36), "neema": (0.30, 0.66, 1.0, 0.34)}

def head(F, hero, closed, opened, talk, x, y, h, mul=None, rot=0, bounce=True, body=True):
    e = opened if talk else closed
    if body and hero in BODY:
        y0, y1, bh, off = BODY[hero]
        F.put(crop_rel(f"{hero}_front", y0, y1), x, y + off * h + bh * h, bh * h, mul=mul)
    F.put(sp(f"{hero}_e_{e}"), x, y - (10 if talk and bounce else 0), h, rot=rot, anchor="center", sy=1.03 if talk and bounce else 1.0, mul=mul)

# ------------------------------------------------------------------ кадры серии
class Shot:
    def __init__(self, bgname, draw, cam, line=None, who=None, text=None, dur=None, lead=0.2, tail=0.45, sfx=(), shake=None, music=None):
        self.bgname, self.draw, self.cam, self.line, self.who, self.text = bgname, draw, cam, line, who, text
        self.sfx, self.shake, self.music, self.lead = list(sfx), shake, music, lead
        if line:
            self.a = load_line(line); self.rms = rms_track(self.a); self.speech = len(self.a) / SR
            self.dur = dur or lead + self.speech + tail
            self.wt = word_times(text, lead, self.speech)
        else:
            self.a = None; self.speech = 0; self.dur = dur

def s1(F, st):  # шар, селфи
    balloon_alina(F, 540, 1330, 1.6, st, "happy", "laughing")
    if st["t"] < 3.0: title_card(F.img, "ЧУЖАЯ ЗЕМЛЯ", "серия 1 · Шар унесло", st["t"] / 3.0)
    if int(st["t"] * 2) % 2 == 0:
        F.d.ellipse([40, 1180, 66, 1206], fill=(230, 40, 40)); F.d.text((78, 1172), "REC", font=ImageFont.truetype(FONT, 38), fill=(255, 255, 255), stroke_width=3, stroke_fill=INK)

def balloon_alina(F, x, y, s, st, closed, opened):
    t = st["t"]; sway = 4 * math.sin(t * 2.2)
    balloon(F, x, y, s, t)
    # тело (рубашка) + голова-эмоция, корзина поверх
    F.put(crop_rel("alina_front", 0.30, 0.56), x + sway - 8 * s, y - 120 * s, 150 * s)
    head(F, "alina", closed, opened, st["talk"], x + sway - 4 * s, y - 330 * s, 175 * s, body=False)
    basket_front(F, x + sway, y, s)

def basket_front(F, bx, by, s):
    F.wpoly([(bx - 95 * s, by - 140 * s), (bx + 95 * s, by - 140 * s), (bx + 80 * s, by), (bx - 80 * s, by)], (176, 124, 70), 6, 41)
    for i in range(5):
        yy = by - 120 * s + i * 26 * s
        F.wline([(bx - 88 * s, yy), (bx + 88 * s, yy)], 2, (120, 80, 44), 50 + i)
    F.wpoly([(bx - 105 * s, by - 160 * s), (bx + 105 * s, by - 160 * s), (bx + 105 * s, by - 132 * s), (bx - 105 * s, by - 132 * s)], (140, 96, 54), 5, 49)

def s2(F, st):  # буря, крупно
    t = st["t"]
    balloon_alina(F, 540 + 10 * math.sin(t * 13), 1500, 2.3, st, "scared", "surprised")
    rain(F, t)
    flash(F, st["p"], [0.12, 0.62])

def flash(F, p, at):
    for a in at:
        if a <= p < a + 0.05:
            ov = Image.new("RGBA", (W, H), (255, 255, 240, 150)); F.img.alpha_composite(ov)

def s2b(F, st):  # шар уносит
    p = st["p"]; x = 540 + 900 * ease(p) ** 1.4; y = 1250 - 200 * p
    balloon(F, x, y, 0.9, st["t"])
    motion_lines(F, x - 150, y - 250, 1.3, 8, int(p * 6), vertical=False)
    rain(F, st["t"]); flash(F, p, [0.3])

def s3(F, st):  # падение на акацию
    p = st["p"]
    if p < 0.55:
        u = p / 0.55; x = 60 + 620 * u; y = 260 + 700 * u * u
        balloon(F, x, y, 0.75, st["t"])
        motion_lines(F, x, y - 300, 0.9, 5, int(p * 10))
    else:
        r = random.Random(int(p * 20))
        for i in range(10):
            q = (p - 0.55) / 0.45
            lx = 700 + r.uniform(-300, 300) * q * 1.5; ly = 640 + r.uniform(-120, 300) * q + 300 * q * q
            F.wpoly(blob(lx, ly, 16, 9, 12, 0.1, i), (92, 146, 72), 3, i)
        # корзина торчит из кроны
        F.wpoly([(640, 640), (780, 650), (770, 740), (650, 735)], (176, 124, 70), 6, 41)

def s4(F, st):  # висит в кроне
    p = st["p"]
    F.put(crop_rel("alina_front", 0.60, 1.0), 700 + 6 * math.sin(st["t"] * 5), 960 + 0, 240)
    leaves_front(F, 700, 700, 0.75, 77)
    head(F, "alina", "scared", "surprised", st["talk"], 700, 585, 230, body=False)
    if p > 0.72:
        q = (p - 0.72) / 0.28
        phone(F, 760 + 30 * q, 760 + 700 * q * q, 1.6, rot=400 * q)

def s5(F, st):  # Кито снизу
    p = st["p"]; t = st["t"]
    if p < 0.4:
        F.put(sp("kito_front"), 560, 1660 - 6 * abs(math.sin(t * 6)), 760)
    else:
        head(F, "kito", "curious", "grinning", st["talk"], 540, 900, 560)
        phone(F, 820, 1180, 3.2, rot=-12)

def s6(F, st):  # падает в стог
    p = st["p"]
    grass_pile(F, 540, 1660, 1.2, 5)
    if p < 0.6:
        u = p / 0.6
        F.put(sp("alina_front"), 540, 400 + 1150 * u * u, 520, rot=200 * u, anchor="center")
        motion_lines(F, 540, 400 + 1150 * u * u - 100, 1.2, 5, int(p * 10))
    else:
        F.put(crop_rel("alina_front", 0.65, 1.0), 540, 1500, 220, rot=180, anchor="center")
        grass_pile(F, 540, 1690, 1.0, 6)
        poof(F, 540, 1580, 1.4, (p - 0.6) / 0.4)

def s7(F, st):  # Кито смеётся
    head(F, "kito", "grinning", "laughing", st["talk"], 640, 820, 560, rot=4 * math.sin(st["t"] * 9))
    grass_pile(F, 250, 1760, 1.3, 6)
    F.put(crop_rel("alina_front", 0.65, 1.0), 240, 1580, 220, rot=170 + 10 * math.sin(st["t"] * 8), anchor="center")

def s8(F, st):  # Амани выходит из травы
    p = st["p"]
    yy = 1700 - 140 * ease(p / 0.35)
    F.put(sp("amani_front"), 420, yy, 900)
    tall_grass(F, 1720, 1.0, 9, xs=range(80, 800, 90))

def s9(F, st):  # Алина в траве: «вай-фай?»
    head(F, "alina", "confused", "happy", st["talk"], 540, 900, 620)
    r = random.Random(4)
    for i in range(9):
        x = 360 + i * 45; F.wline([(x, 640 + r.uniform(-20, 20)), (x + r.uniform(-50, 50), 560)], 4, (170, 128, 50), i)
    grass_pile(F, 540, 1500, 1.9, 8)

def s10(F, st):  # Амани подозрительно + Кито давится смехом
    head(F, "amani", "suspicious", "surprised", st["talk"], 430, 880, 620)
    head(F, "kito", "laughing", "laughing", False, 820, 1330, 320, rot=6 * math.sin(st["t"] * 14), body=False)

def s11(F, st):
    head(F, "amani", "serious", "suspicious", st["talk"], 540, 900, 640, mul=DUSK)

def s12(F, st):
    head(F, "alina", "scared", "surprised", st["talk"], 540, 900, 640, mul=DUSK)

def s13(F, st):  # тропа льва
    p = st["p"]
    if p > 0.45:
        lion_eyes(F, 280, 1370, 1.0, glow=min(1, (p - 0.45) / 0.2))
    tall_grass(F, 1440, 0.8, 14, xs=range(-40, 560, 80), mul=(0.55, 0.5, 0.75))
    F.put(sp("alina_front"), 560, 1640, 560, mul=DUSK)
    F.put(sp("amani_front"), 790, 1650, 680, mul=DUSK)

def s14(F, st):  # бежим
    p = st["p"]; t = st["t"]
    lion_eyes(F, 250 + 120 * p, 1300, 1.6, glow=1)
    tall_grass(F, 1440, 0.8, 14, xs=range(-40, 400, 80), mul=(0.55, 0.5, 0.75))
    run = ease(max(0, (p - 0.25) / 0.75))
    b = abs(math.sin(t * 16)) * 25
    F.put(sp("alina_side"), 560 + 700 * run, 1640 - b, 560, flip=True, rot=-8 * (run > 0), mul=DUSK)
    F.put(sp("amani_side"), 790 + 700 * run, 1650 - abs(math.sin(t * 16 + 1)) * 25, 680, rot=-8 * (run > 0), mul=DUSK)
    if run > 0: motion_lines(F, 500 + 700 * run, 1400, 1.0, 5, int(t * 10), vertical=False)

def s_end(F, st):
    d = F.d; p = st["p"]
    fb = ImageFont.truetype(FONT, 130); fs = ImageFont.truetype(FONT, 50)
    for txt, f, y, c in [("ЧАСТЬ 2", fb, 330, (233, 76, 60)), ("Что будет с Алиной?", fs, 500, INK), ("Пиши в комментариях!", fs, 570, INK)]:
        tw = d.textlength(txt, font=f); d.text(((W - tw) / 2, y), txt, font=f, fill=c, stroke_width=4 if f is fb else 0, stroke_fill=INK)
    head(F, "kito", "mischievous", "grinning", int(st["t"] * 3) % 2 == 0, 360, 1250, 380)
    head(F, "alina", "confused", "confused", False, 720, 1260, 360)

def build_shots():
    sky1 = [(0, 540, 1000, 1.0), (1, 540, 900, 1.3)]
    return [
        Shot("sky", s1, sky1, "L01", "alina", "Всем привет! Я лечу над настоящей Африкой! Подписывайтесь!", dur=None, tail=0.5, music="play",
             sfx=[(0.0, wind(4, 0.08))]),
        Shot("storm", s2, [(0, 540, 1050, 1.6), (1, 540, 1080, 1.8)], "L02", "alina", "Ой... А так и должно быть? Ребята, я лечу не туда!", shake=6,
             sfx=[(0.3, thunder(1)), (0.0, wind(5, 0.3))], music="drama"),
        Shot("storm", s2b, [(0, 540, 1000, 1.0)], dur=1.4, sfx=[(0.0, anim.whoosh(0.6)), (0.4, thunder(2))]),
        Shot("sunset", s3, [(0, 540, 960, 1.0), (0.55, 600, 900, 1.1), (1, 680, 800, 1.5)], dur=2.0, shake=None,
             sfx=[(0.0, anim.whoosh(0.8)), (1.1, thud()), (1.1, rustle(1.0))], music="play"),
        Shot("sunset", s4, [(0, 700, 760, 2.0), (1, 700, 820, 2.2)], "L03", "alina", "Только не телефон... Нет-нет-нет!",
             sfx=[(0.0, rustle(0.6))]),
        Shot("sunset", s5, [(0, 560, 1250, 1.2), (0.39, 560, 1150, 1.4), (0.4, 540, 960, 1.1), (1, 540, 940, 1.2)], "L04", "kito",
             "Ого! Тётя с неба упала! И телефон уронила!", lead=0.5, sfx=[(0.05, anim.pop(500))]),
        Shot("sunset", s6, [(0, 540, 1100, 1.0)], dur=1.4, sfx=[(0.0, anim.whoosh(0.7)), (0.85, thud()), (0.85, rustle(0.9))]),
        Shot("sunset", s7, [(0, 540, 1050, 1.1), (1, 540, 1000, 1.25)], "L05", "kito", "Ха-ха! Ещё раз так сделай!"),
        Shot("sunset", s8, [(0, 440, 1300, 1.2), (0.45, 440, 1250, 1.3), (1, 440, 1030, 2.6)], "L06", "amani", "Кито. Отойди от неё.",
             lead=1.0, tail=0.7, sfx=[(0.0, rustle(1.2))], music="drama"),
        Shot("sunset", s9, [(0, 540, 1000, 1.1), (1, 540, 980, 1.2)], "L07", "alina", "Привет... А у вас тут вай-фай есть?", music="play"),
        Shot("sunset", s10, [(0, 560, 1000, 1.1), (1, 560, 1000, 1.18)], "L08", "amani", "Вай... что?", tail=0.8),
        Shot("dusk", s11, [(0, 540, 960, 1.15), (1, 540, 940, 1.3)], "L09", "amani", "Тихо. Не двигайся.", music="drama",
             sfx=[(0.0, wind(3, 0.06))]),
        Shot("dusk", s12, [(0, 540, 960, 1.2)], "L10", "alina", "А почему?"),
        Shot("dusk", s13, [(0, 560, 1300, 1.2), (1, 480, 1320, 1.45)], "L11", "amani", "Потому что ты сидишь на тропе льва.", tail=1.2,
             sfx=[(2.4, growl(1.6, 0.6))]),
        Shot("dusk", s14, [(0, 560, 1300, 1.2), (1, 760, 1300, 1.2)], "L12", "amani", "Бежим!", lead=0.2, tail=1.6, shake=5,
             sfx=[(0.0, growl(2.0, 1.0)), (0.5, anim.whoosh(0.5))]),
        Shot("paper", s_end, [(0, 540, 960, 1.0)], dur=3.4, sfx=[(0.0, anim.pop(700))], music="play"),
    ]

# ------------------------------------------------------------------ рендер
SHOTS = None
def render_one(job):
    global SHOTS
    if SHOTS is None: SHOTS = build_shots()
    i, si, t, talk, sub = job
    sh = SHOTS[si]; p = t / sh.dur
    st = dict(t=t, p=p, talk=talk)
    shake = sh.shake * (1 if sh.bgname != "sunset" else 0) if sh.shake else 0
    F = Frame(bg(sh.bgname), cam_at(sh.cam, p), shake, t)
    if si == 3 and 0.55 <= p < 0.75:  # удар о дерево
        F = Frame(bg(sh.bgname), cam_at(sh.cam, p), 12, t)
    sh.draw(F, st)
    if sub: subtitle(F.img, sh.text, sub, COL[sh.who])
    elif sh.line and sh.speech and sh.lead <= t: subtitle(F.img, sh.text, 0 if t < sh.wt[0] else max(k for k, w in enumerate(sh.wt) if t >= w), COL[sh.who])
    F.img.convert("RGB").save(f"{WORK}/frames/{i:05d}.jpg", quality=92)
    return i

def main():
    os.makedirs(WORK, exist_ok=True)
    shutil.rmtree(f"{WORK}/frames", ignore_errors=True); os.makedirs(f"{WORK}/frames")
    shots = build_shots()
    total = sum(s.dur for s in shots)
    audio = np.zeros(int(SR * (total + 1)), np.float32); voice = np.zeros_like(audio)
    jobs, t0, fi = [], 0.0, 0
    sections, cur, cur_t = [], None, 0.0
    only = os.environ.get("ONLY")  # быстрый просмотр: ONLY=3,5 — только эти кадры
    for si, sh in enumerate(shots):
        if sh.music and sh.music != cur:
            if cur: sections.append((cur_t, t0, cur))
            cur, cur_t = sh.music, t0
        if sh.line:
            st_ = int((t0 + sh.lead) * SR); audio[st_:st_ + len(sh.a)] += sh.a; voice[st_:st_ + len(sh.a)] += sh.a
        for off, clip in sh.sfx:
            st_ = int((t0 + off) * SR); n = min(len(clip), len(audio) - st_); audio[st_:st_ + n] += clip[:n] * 0.7
        nf = int(round(sh.dur * FPS))
        for f in range(nf):
            t = f / FPS; talk = False
            if sh.line:
                k = int((t - sh.lead) * FPS)
                if 0 <= k < len(sh.rms): talk = (sh.rms[k] > 0.2 and (k // 3) % 2 == 0) or sh.rms[k] > 0.65
            if not only or str(si) in only.split(","):
                jobs.append((fi, si, t, talk, None))
            fi += 1
        t0 += sh.dur
    sections.append((cur_t, total, cur))
    print("frames", fi, "render", len(jobs), "dur", round(total, 1), flush=True)
    if only:
        jobs = jobs[::10]
    with ProcessPoolExecutor(4) as ex:
        for n, _ in enumerate(ex.map(render_one, jobs, chunksize=8)):
            if n % 200 == 0: print("frame", n, flush=True)
    if only: return
    audio += anim.duck(anim.music_track(total + 1, sections), voice) * 0.55
    audio = audio[:int(SR * total)]; audio = np.clip(audio / max(1.0, np.abs(audio).max() / 0.95), -1, 1)
    sf.write(f"{WORK}/audio.wav", audio, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", f"{WORK}/frames/%05d.jpg", "-i", f"{WORK}/audio.wav",
                    "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
                    "-shortest", "-movflags", "+faststart", f"{WORK}/ep1_720p.mp4"], check=True)
    print("DONE", f"{WORK}/ep1_720p.mp4", flush=True)

if __name__ == "__main__":
    main()
