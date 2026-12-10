# Мир «Кухонной банды» в 16:9 (1920x1080) для длинных серий: фоны, свет, камера, титры, HUD.
# Герои — те же функции из geroi.py (формы не меняются), здесь только окружение.
import math, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import geroi
geroi.W, geroi.H = 1920, 1080
from geroi import (OUT, LW, SUBFONT, COL, esc, sparkle, heart, sfx, zzz, face, kipish, tosha, puzya, kapa, palych,
                   robot_vacuum, baby_sponge, float_hearts, light_rays, ribbon_bow, subtitle)

W, H = 1920, 1080
CYW = 760                 # линия столешницы в широком плане кухни
HS = 0.72                 # (старое) общий масштаб героев
# Пропорции по «реальным» размерам: чайник 24 см, тостер 24, губка ~10 (мультяшно 14), кофемашина 38, холодильник 180, пылесос Ø35.
HSC = dict(kipish=0.78, tosha=0.74, puzya=0.6, kapa=0.86)   # масштаб каждого героя на кухне (k=1)
FK = 1.25                 # во сколько раз крупнее герои в планах «на полу», «обрыв», «ведро»
POS = dict(kipish=230, tosha=520, puzya=790, kapa=1100)
KW = 2400                 # ширина мира кухни (Палыч целиком помещается в крупных планах)
FR2 = (1300, -203, 1.3)   # Палыч: x0, y0, масштаб — высокий, выше столешницы вдвое
TIME = 0.0                # текущее время кадра (ставит движок) — для дыхания героев
PAL_FACE = (FR2[0] + 255 * FR2[2], FR2[1] + 305 * FR2[2])

DEFS = '''<defs>
<radialGradient id="vign" cx="50%" cy="50%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.55"/></radialGradient>
<radialGradient id="glowY" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFE9A8" stop-opacity="0.75"/><stop offset="100%" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
<radialGradient id="glowW" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFF8E1" stop-opacity="0.9"/><stop offset="100%" stop-color="#FFF8E1" stop-opacity="0"/></radialGradient>
<radialGradient id="glowR" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FF3B30" stop-opacity="0.65"/><stop offset="100%" stop-color="#FF3B30" stop-opacity="0"/></radialGradient>
<radialGradient id="glowG" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#3DDC84" stop-opacity="0.55"/><stop offset="100%" stop-color="#3DDC84" stop-opacity="0"/></radialGradient>
<radialGradient id="glowM" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#CFE3FF" stop-opacity="0.55"/><stop offset="100%" stop-color="#CFE3FF" stop-opacity="0"/></radialGradient>
<linearGradient id="skyEve" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2B3A78"/><stop offset="60%" stop-color="#8A5A9E"/><stop offset="100%" stop-color="#F29A6B"/></linearGradient>
<linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#070B24"/><stop offset="100%" stop-color="#1B2552"/></linearGradient>
<linearGradient id="skyPre" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1B2552"/><stop offset="100%" stop-color="#6A5A9A"/></linearGradient>
<linearGradient id="skyDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7FB8F0"/><stop offset="55%" stop-color="#FFC48A"/><stop offset="100%" stop-color="#FFE7A8"/></linearGradient>
<linearGradient id="beamF" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FFE7A3" stop-opacity="0.55"/><stop offset="100%" stop-color="#FFE7A3" stop-opacity="0.18"/></linearGradient>
<linearGradient id="moonShaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#DCE8FF" stop-opacity="0.55"/><stop offset="100%" stop-color="#DCE8FF" stop-opacity="0"/></linearGradient>
<linearGradient id="binWall" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#15181E"/><stop offset="50%" stop-color="#3A404B"/><stop offset="100%" stop-color="#15181E"/></linearGradient>
<linearGradient id="titleG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF3A0"/><stop offset="100%" stop-color="#FFB02E"/></linearGradient>
<clipPath id="aboveBin" clipPathUnits="userSpaceOnUse"><rect x="0" y="-3000" width="7000" height="3060"/></clipPath>
</defs>'''


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, q):
    return a + (b - a) * q


def cam(world, fx, fy, z, ww=W, wh=H):
    """точка мира (fx, fy) — в центр экрана, зум z; не выходим за края мира"""
    tx, ty = W / 2 - z * fx, H / 2 - z * fy
    tx = min(0, max(W - z * ww, tx))
    ty = min(0, max(H - z * wh, ty))
    return f'<g transform="translate({tx:.1f},{ty:.1f}) scale({z:.4f})">{world}</g>'


def shake(content, amp, t, f=47):
    return f'<g transform="translate({math.sin(t*f)*amp:.1f},{math.cos(t*f*1.3)*amp*0.6:.1f})">{content}</g>'


# ------------------------------------------------------------ палитры
PAL = {
    "eve":   dict(wall="#FFE6C4", stripe="#F6D3A6", sky="url(#skyEve)", cab="#F2C597", door="#F6CAA2", tile="#DDEEF5", grout="#BCD8E3",
                  top="#C98A59", front="#F0B887", floor="#D9A77A", lamp="#FFF3A0", lampshade="#3FA34D", cur="#E04A3A"),
    "night": dict(wall="#323A5C", stripe="#2A3150", sky="url(#skyNight)", cab="#5A4A44", door="#64524B", tile="#3A4868", grout="#2F3A55",
                  top="#5C4433", front="#5A463B", floor="#4A3A2E", lamp="#6D6D6D", lampshade="#2B5E33", cur="#7A2A2A"),
    "pre":   dict(wall="#4A4A6E", stripe="#41416A", sky="url(#skyPre)", cab="#7A5E52", door="#846658", tile="#56648A", grout="#4A5778",
                  top="#7A5A44", front="#7C604E", floor="#6A5240", lamp="#6D6D6D", lampshade="#2B5E33", cur="#9A3A3A"),
    "dawn":  dict(wall="#FFE9CC", stripe="#FAD7AE", sky="url(#skyDawn)", cab="#F2C597", door="#F6CAA2", tile="#E3F1F6", grout="#C4DEE8",
                  top="#C98A59", front="#F0B887", floor="#D9A77A", lamp="#FFF3A0", lampshade="#3FA34D", cur="#E04A3A"),
}


def wall_clock(x, y, r, hhmm, night):
    h, m = [int(v) for v in hhmm.split(":")]
    a_h = (h % 12 + m / 60) / 12 * 2 * math.pi
    a_m = m / 60 * 2 * math.pi
    s = f'<circle cx="{x}" cy="{y}" r="{r}" fill="{"#fff" if not night else "#C9CFE0"}" stroke="{OUT}" stroke-width="{LW}"/>'
    for i in range(12):
        a = i / 12 * 2 * math.pi
        s += f'<line x1="{x+math.sin(a)*r*0.78:.1f}" y1="{y-math.cos(a)*r*0.78:.1f}" x2="{x+math.sin(a)*r*0.9:.1f}" y2="{y-math.cos(a)*r*0.9:.1f}" stroke="{OUT}" stroke-width="4"/>'
    s += f'<line x1="{x}" y1="{y}" x2="{x+math.sin(a_h)*r*0.5:.1f}" y2="{y-math.cos(a_h)*r*0.5:.1f}" stroke="{OUT}" stroke-width="9" stroke-linecap="round"/>'
    s += f'<line x1="{x}" y1="{y}" x2="{x+math.sin(a_m)*r*0.75:.1f}" y2="{y-math.cos(a_m)*r*0.75:.1f}" stroke="{OUT}" stroke-width="6" stroke-linecap="round"/>'
    s += f'<circle cx="{x}" cy="{y}" r="7" fill="{OUT}"/>'
    return s


def snowfall(x0, y0, w, h, t, n=22, seed=0, op=0.9):
    s = ""
    for i in range(n):
        x = x0 + ((i * 97 + seed * 31) % w) + 8 * math.sin(t * 1.7 + i)
        y = y0 + ((i * 61 + seed * 17 + t * (40 + i % 4 * 12)) % h)
        s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{3 + i % 3}" fill="#fff" opacity="{op}"/>'
    return s


def kitchen_bg(mode, t, clock="18:40", truck=None):
    """Широкая кухня 16:9. truck — 0..1, положение мусоровоза за окном (или None)."""
    P = PAL[mode]
    night = mode in ("night", "pre")
    s = f'<rect x="0" y="0" width="{KW}" height="{H}" fill="{P["wall"]}"/>'
    s += "".join(f'<rect x="{x}" y="0" width="14" height="{H}" fill="{P["stripe"]}"/>' for x in range(30, KW, 100))
    # окно
    wx, wy, ww, wh = 610, 130, 360, 330
    s += f'<rect x="{wx}" y="{wy}" width="{ww}" height="{wh}" rx="12" fill="{P["sky"]}" stroke="{OUT}" stroke-width="{LW}"/>'
    # дома за окном (силуэты) и улица
    bc = {"eve": "#3B3463", "night": "#0B1030", "pre": "#2A2A55", "dawn": "#E3A77A"}[mode]
    for i, (bx, bw, bh) in enumerate(((wx + 10, 70, 120), (wx + 85, 60, 170), (wx + 150, 90, 100), (wx + 245, 55, 150), (wx + 300, 55, 115))):
        s += f'<rect x="{bx}" y="{wy+wh-bh}" width="{bw}" height="{bh}" fill="{bc}"/>'
        if mode != "dawn":
            for k in range(3):
                for j in range(2):
                    on = (i * 3 + k + j) % 4 != 0 and (mode == "eve" or (i + k + j) % 3 == 0)
                    if on:
                        s += f'<rect x="{bx+10+j*24}" y="{wy+wh-bh+14+k*32}" width="12" height="16" fill="#FFD966" opacity="0.85"/>'
    if mode in ("night", "pre"):
        s += f'<circle cx="{wx+280}" cy="{wy+70}" r="34" fill="#FFF6C8"/><circle cx="{wx+296}" cy="{wy+60}" r="30" fill="#0E1636"/>'
        s += f'<ellipse cx="{wx+275}" cy="{wy+70}" rx="90" ry="80" fill="url(#glowM)"/>'
        for (a, b) in ((40, 50), (120, 40), (190, 110), (70, 140), (320, 160), (230, 30)):
            s += sparkle(wx + a, wy + b, 7 + (int(t * 3 + a) % 3))
    elif mode == "dawn":
        sy = wy + wh - 40 - 30 * min(1, t / 6)
        s += f'<circle cx="{wx+180}" cy="{sy}" r="160" fill="url(#glowW)"/><circle cx="{wx+180}" cy="{sy}" r="46" fill="#FFE27A" stroke="#FFB84D" stroke-width="6"/>'
    elif mode == "eve":
        s += f'<circle cx="{wx+90}" cy="{wy+wh-30}" r="40" fill="#FFB36B" opacity="0.9"/>'
    if truck is not None:
        tx = wx - 120 + truck * (ww + 240)
        ty = wy + wh - 14
        s += f'<g transform="translate({tx:.1f},{ty})">'
        s += f'<rect x="-70" y="-50" width="90" height="42" rx="4" fill="#3E8E41" stroke="{OUT}" stroke-width="4"/><rect x="20" y="-40" width="40" height="32" rx="5" fill="#F5B82E" stroke="{OUT}" stroke-width="4"/>'
        s += f'<circle cx="-45" cy="-6" r="10" fill="{OUT}"/><circle cx="35" cy="-6" r="10" fill="{OUT}"/>'
        s += f'<polygon points="60,-30 160,-50 160,0 60,-14" fill="#FFF3A0" opacity="0.45"/></g>'
    if mode != "dawn" or True:
        s += snowfall(wx + 5, wy + 5, ww - 10, wh - 10, t, 24, 1, 0.85 if mode != "dawn" else 0.6)
    s += f'<line x1="{wx+ww/2}" y1="{wy}" x2="{wx+ww/2}" y2="{wy+wh}" stroke="{OUT}" stroke-width="{LW}"/>'
    s += f'<line x1="{wx}" y1="{wy+wh/2}" x2="{wx+ww}" y2="{wy+wh/2}" stroke="{OUT}" stroke-width="{LW}"/>'
    s += f'<rect x="{wx-14}" y="{wy+wh-6}" width="{ww+28}" height="20" rx="6" fill="#EDEDED" stroke="{OUT}" stroke-width="{LW*0.7}"/>'
    for side in (0, 1):
        x1 = wx - 40 if side == 0 else wx + ww + 40
        x2 = wx + 30 if side == 0 else wx + ww - 30
        s += f'<path d="M{x1},{wy-25} L{x2},{wy-25} Q{(x1+x2)/2},{wy+150} {x2+(-1 if side==0 else 1)*-8},{wy+wh+40} L{x1},{wy+wh+50} Z" fill="{P["cur"]}" stroke="{OUT}" stroke-width="{LW*0.8}" stroke-linejoin="round"/>'
    s += f'<rect x="{wx-70}" y="{wy-40}" width="{ww+140}" height="18" rx="9" fill="#8D5B3E" stroke="{OUT}" stroke-width="5"/>'
    # верхние шкафы
    for (x, w_) in ((-20, 440), (1000, 300)):
        s += f'<rect x="{x}" y="90" width="{w_}" height="270" fill="{P["cab"]}" stroke="{OUT}" stroke-width="{LW}"/>'
        n = 2
        dw = (w_ - 30) / n
        for i in range(n):
            dx = x + 15 + i * dw
            s += f'<rect x="{dx+6}" y="106" width="{dw-12}" height="238" rx="14" fill="{P["door"]}" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
            s += f'<circle cx="{dx+(dw-34 if i==0 else 28)}" cy="300" r="10" fill="{OUT}"/>'
    # полка с банками и цветком
    s += f'<rect x="60" y="470" width="420" height="22" rx="6" fill="#C98A59" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
    for (jx, lc, fc) in ((80, "#E04A3A", "#BFE0F3"), (160, "#4CAF50", "#FCE9A8"), (240, "#F5B82E", "#F8D2C4")):
        s += f'<rect x="{jx}" y="380" width="62" height="90" rx="10" fill="{fc}" stroke="{OUT}" stroke-width="{LW*0.7}"/><rect x="{jx-4}" y="366" width="70" height="22" rx="6" fill="{lc}" stroke="{OUT}" stroke-width="{LW*0.6}"/>'
    s += f'<path d="M390,400 Q370,340 410,300" fill="none" stroke="#3E8E41" stroke-width="16" stroke-linecap="round"/>'
    s += f'<path d="M405,400 Q450,330 470,300 Q460,360 420,400 Z" fill="#4CAF50" stroke="{OUT}" stroke-width="6"/>'
    s += f'<path d="M360,420 L450,420 L438,470 L372,470 Z" fill="#E06A3A" stroke="{OUT}" stroke-width="7" stroke-linejoin="round"/>'
    # часы
    s += wall_clock(515, 250, 44, clock, night)
    # лампа
    lx = 790
    s += f'<line x1="{lx}" y1="0" x2="{lx}" y2="20" stroke="{OUT}" stroke-width="6"/>'
    s += f'<path d="M{lx-110},90 Q{lx-105},12 {lx},10 Q{lx+105},12 {lx+110},90 Z" fill="{P["lampshade"]}" stroke="{OUT}" stroke-width="{LW}" stroke-linejoin="round"/>'
    s += f'<ellipse cx="{lx}" cy="94" rx="36" ry="16" fill="{P["lamp"]}" stroke="{OUT}" stroke-width="{LW*0.7}"/>'
    # фартук
    s += f'<rect x="-10" y="560" width="1320" height="{CYW-560}" fill="{P["tile"]}" stroke="{OUT}" stroke-width="{LW}"/>'
    for x in range(40, 1300, 100):
        s += f'<line x1="{x}" y1="565" x2="{x}" y2="{CYW}" stroke="{P["grout"]}" stroke-width="4"/>'
    for y in (627, 694):
        s += f'<line x1="0" y1="{y}" x2="1300" y2="{y}" stroke="{P["grout"]}" stroke-width="4"/>'
    # столешница и нижние шкафы
    s += f'<rect x="-10" y="{CYW}" width="1320" height="56" fill="{P["top"]}" stroke="{OUT}" stroke-width="{LW}"/>'
    s += f'<rect x="-10" y="{CYW+56}" width="1320" height="{H-CYW-46}" fill="{P["front"]}" stroke="{OUT}" stroke-width="{LW}"/>'
    for i, x in enumerate(range(10, 1290, 320)):
        s += f'<rect x="{x}" y="{CYW+76}" width="300" height="230" rx="14" fill="{P["door"]}" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
        s += f'<rect x="{x+130}" y="{CYW+92}" width="40" height="12" rx="6" fill="{OUT}"/>'
    return s


def night_light(mode, lamp=False, fridge=0.0, red=0.0, t=0.0):
    """Свет поверх сцены: ночная синева, тёплая лампа, свет из холодильника, красная тревога."""
    s = ""
    if mode == "night":
        s += f'<rect width="{KW}" height="{H}" fill="#0B1030" opacity="0.30"/>'
        s += f'<polygon points="620,140 960,140 1260,{CYW} 700,{CYW}" fill="url(#moonShaft)" opacity="0.55"/>'
    elif mode == "pre":
        s += f'<rect width="{KW}" height="{H}" fill="#2A1F55" opacity="0.18"/>'
    elif mode == "dawn":
        s += f'<polygon points="620,140 960,140 1500,{H} 520,{H}" fill="#FFE7A3" opacity="0.18"/>'
        s += f'<ellipse cx="790" cy="300" rx="900" ry="500" fill="url(#glowW)" opacity="0.35"/>'
    elif mode == "eve":
        s += f'<rect width="{KW}" height="{H}" fill="#FF9A3C" opacity="0.06"/>'
    if lamp:
        s += f'<ellipse cx="790" cy="300" rx="760" ry="520" fill="url(#glowY)" opacity="0.55"/>'
    if fridge > 0:
        s += f'<ellipse cx="1560" cy="700" rx="{900*fridge:.0f}" ry="{600*fridge:.0f}" fill="url(#glowY)" opacity="{0.9*fridge:.2f}"/>'
    if red > 0:
        s += f'<rect width="{KW}" height="{H}" fill="#FF2A2A" opacity="{red:.2f}"/>'
    return s


# ------------------------------------------------------------ герои в широком плане
SHADOW = dict(kipish=150, tosha=165, puzya=160, kapa=150)
BREATH_PH = dict(kipish=0.0, tosha=1.7, puzya=3.1, kapa=4.4)


def hero(h, x, base, ex, dy=0.0, k=1.0, s=None, shadow=True):
    """герой в своём масштабе HSC[h]*k (s — явный масштаб, если нужен), с тенью и лёгким дыханием"""
    s = HSC[h] * k if s is None else s
    rot = ex.get("_rot", 0)
    if h == "kipish":
        g = kipish(x, base, ex, dy, ex.get("_steam", 0), s=s)
    elif h == "tosha":
        g = tosha(x, base, ex, dy, s=s, toast_up=ex.get("_toast", 0), shine=ex.get("_shine", False))
    elif h == "puzya":
        g = puzya(x, base, ex, dy, s=s, bubbles=ex.get("_bub", True), bald=True)
    elif h == "kapa":
        g = kapa(x, base, ex, dy, s=s, steam=ex.get("_steam", 0), cup=ex.get("_cup", True))
    else:
        g = ""
    b = 0.014 * math.sin(TIME * 2.6 + BREATH_PH.get(h, 0))     # дыхание: чуть шире-ниже / уже-выше
    g = f'<g transform="translate({x},{base}) scale({1+b:.4f},{1-b:.4f}) translate({-x},{-base})">{g}</g>'
    if rot:
        g = f'<g transform="rotate({rot} {x} {base})">{g}</g>'
    if shadow:
        rx = SHADOW.get(h, 150) * s * (1 - min(0.6, abs(dy) / 400))
        g = f'<ellipse cx="{x}" cy="{base+4}" rx="{rx:.0f}" ry="{rx*0.14:.0f}" fill="#000" opacity="0.22"/>' + g
    return g


def pal(ex, open_door=False, cake=False):
    return palych(FR2[0], FR2[1], ex, open_door=open_door, s=FR2[2], cake=cake)


# ------------------------------------------------------------ реквизит
def note_paper(x, y, s=1.0, text_k=1.0, rot=-4):
    """записка Пузи; text_k — сколько текста уже написано (0..1)"""
    lines = ["Вам теперь есть", "кем мыть.", "Только не ссорьтесь.", "Ваша Пузя"]
    total = sum(len(l) for l in lines)
    left = int(total * text_k)
    g = f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
    g += f'<rect x="-210" y="-150" width="420" height="300" fill="#FFF8D6" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
    for i in range(5):
        g += f'<line x1="-190" y1="{-95+i*55}" x2="190" y2="{-95+i*55}" stroke="#BFD7EA" stroke-width="3"/>'
    for i, l in enumerate(lines):
        k = max(0, min(len(l), left))
        left -= len(l)
        if k:
            g += f'<text x="-180" y="{-108+i*55+ (10 if i==3 else 0)}" font-family="{SUBFONT}" font-style="italic" font-weight="700" font-size="34" fill="#2B5DA8">{esc(l[:k])}</text>'
    if text_k >= 1:
        g += heart(150, 92, 0.55)
    g += '</g>'
    return g


def sponge_pack(x, base, s=1.0, opened=0.0, rot=0, wiggle=0.0):
    """упаковка «НОВЫЕ ГУБКИ 3 шт.»; opened 0..1 — крышка откидывается"""
    g = f'<g transform="translate({x},{base}) rotate({rot + wiggle}) scale({s})">'
    g += f'<rect x="-170" y="-200" width="340" height="200" rx="14" fill="#7EC8F2" stroke="{OUT}" stroke-width="{LW}"/>'
    g += f'<rect x="-150" y="-180" width="300" height="110" rx="12" fill="#E8F6FF" stroke="{OUT}" stroke-width="{LW*0.6}"/>'
    if opened < 0.5:
        for i, (c1, c2) in enumerate((("#F06292", "#FFE082"), ("#4FC3F7", "#FFE082"), ("#81C784", "#FFE082"))):
            bx = -100 + i * 100
            g += f'<rect x="{bx-38}" y="-168" width="76" height="30" fill="{c1}" stroke="{OUT}" stroke-width="4"/><rect x="{bx-38}" y="-138" width="76" height="56" fill="{c2}" stroke="{OUT}" stroke-width="4"/>'
        g += f'<path d="M-150,-180 L-60,-180 L-150,-100 Z" fill="#fff" opacity="0.5"/>'
    g += f'<text x="0" y="-30" font-family="{SUBFONT}" font-weight="800" font-size="34" text-anchor="middle" fill="#fff" stroke="{OUT}" stroke-width="6" paint-order="stroke">НОВЫЕ ГУБКИ · 3 шт.</text>'
    if opened > 0:
        a = -110 * opened
        g += f'<g transform="rotate({a:.1f} -170 -180)"><rect x="-170" y="-196" width="340" height="22" rx="8" fill="#5BB3E3" stroke="{OUT}" stroke-width="6"/></g>'
    g += '</g>'
    return g


def espresso_cup(x, base, s=1.0, steam_t=None):
    g = f'<g transform="translate({x},{base}) scale({s})">'
    g += f'<ellipse cx="0" cy="-4" rx="58" ry="12" fill="#fff" stroke="{OUT}" stroke-width="6"/>'
    g += f'<path d="M-38,-70 L38,-70 L30,-14 Q28,-8 20,-8 L-20,-8 Q-28,-8 -30,-14 Z" fill="#fff" stroke="{OUT}" stroke-width="6" stroke-linejoin="round"/>'
    g += f'<ellipse cx="0" cy="-70" rx="38" ry="8" fill="#5D3A1A" stroke="{OUT}" stroke-width="4"/>'
    g += f'<path d="M36,-60 q26,0 22,22 q-4,16 -26,12" fill="none" stroke="{OUT}" stroke-width="6"/>'
    g += '</g>'
    if steam_t is not None:
        for i in range(3):
            xx = x + (-16 + i * 16) * s
            ph = (steam_t * 1.2 + i * 0.3) % 1
            g += f'<path d="M{xx:.0f},{base-90*s-ph*30:.0f} q-10,-18 0,-36 t0,-36" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="{0.8*(1-ph):.2f}"/>'
    return g


def bread_crust(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><path d="M-60,20 Q-70,-30 -30,-40 Q0,-50 30,-40 Q70,-30 60,20 Z" fill="#D9944E" stroke="{OUT}" stroke-width="7"/>'
            f'<path d="M-40,14 Q-46,-20 -20,-26 Q0,-32 20,-26 Q46,-20 40,14 Z" fill="#F3D9A4"/></g>')


# ------------------------------------------------------------ гигантский пол (панорама ночью)
FW = 6200       # ширина мира пола
FY = 940        # линия, на которой стоят герои
FLOOR_TOP = 660


def floor_view(t, fx, fy, z, fg="", **kw):
    """пол с камерой: рисуем только видимую часть (+ запас)"""
    vx0 = max(0, min(FW - W / z, fx - W / 2 / z))
    x0, x1 = vx0 - 700, vx0 + W / z + 700
    return cam(floor_bg(t, x0, x1, **kw) + fg, fx, fy, z, FW)


def floor_bg(t, x0=0, x1=FW, beam=1.0, red=0.0, mouse_shadow=0.0, dock=True, bin_lid=0.0, dark=0.0):
    """Ночной пол глазами героев. Рисуем только видимое (x0..x1)."""
    s = f'<rect x="{x0-10}" y="0" width="{x1-x0+20}" height="{FLOOR_TOP}" fill="#262C48"/>'
    # стена/плинтус
    s += f'<rect x="{x0-10}" y="{FLOOR_TOP-70}" width="{x1-x0+20}" height="70" fill="#3A3150" stroke="{OUT}" stroke-width="{LW}"/>'
    # пол: доски с перспективой
    s += f'<rect x="{x0-10}" y="{FLOOR_TOP}" width="{x1-x0+20}" height="{H-FLOOR_TOP+10}" fill="#4A3A2E"/>'
    for y in (690, 728, 778, 842, 922, 1022):
        s += f'<line x1="{x0-10}" y1="{y}" x2="{x1+10}" y2="{y}" stroke="#3A2C22" stroke-width="5"/>'
    for k in range(int(x0 // 300) - 1, int(x1 // 300) + 2):
        bx = k * 300
        s += f'<line x1="{bx}" y1="{FLOOR_TOP}" x2="{bx - 160}" y2="{H}" stroke="#3A2C22" stroke-width="4"/>'
    # 1) гигантская столешница слева (0..1000): цоколь и дверцы уходят вверх
    if x0 < 1100:
        s += f'<rect x="-20" y="-40" width="1000" height="{FLOOR_TOP-90}" fill="#5A463B" stroke="{OUT}" stroke-width="{LW*1.4}"/>'
        s += f'<rect x="40" y="-60" width="420" height="{FLOOR_TOP-170}" rx="22" fill="#64524B" stroke="{OUT}" stroke-width="{LW*1.2}"/>'
        s += f'<rect x="510" y="-60" width="420" height="{FLOOR_TOP-170}" rx="22" fill="#64524B" stroke="{OUT}" stroke-width="{LW*1.2}"/>'
        s += f'<rect x="410" y="200" width="24" height="140" rx="12" fill="{OUT}"/><rect x="536" y="200" width="24" height="140" rx="12" fill="{OUT}"/>'
        s += f'<rect x="-20" y="{FLOOR_TOP-90}" width="1000" height="90" fill="#2A2230" stroke="{OUT}" stroke-width="{LW}"/>'
        # конец полотенца
        s += towel_strip(760, -60, FLOOR_TOP + 60, 120)
    # крошки и горошина
    for (cx, cy, r, c) in ((1250, FY - 10, 16, "#D9944E"), (1330, FY + 30, 10, "#D9944E"), (1420, FY - 40, 8, "#F3D9A4"), (2050, FY + 40, 12, "#D9944E")):
        if x0 - 50 < cx < x1 + 50:
            s += f'<path d="M{cx-r},{cy} L{cx-r*0.6},{cy-r} L{cx+r*0.5},{cy-r*0.9} L{cx+r},{cy-r*0.1} L{cx+r*0.4},{cy+r*0.3} L{cx-r*0.7},{cy+r*0.3} Z" fill="{c}" stroke="{OUT}" stroke-width="5" stroke-linejoin="round"/>'
    if x0 - 80 < 1620 < x1 + 80:
        s += f'<ellipse cx="1620" cy="{FY+6}" rx="30" ry="6" fill="#000" opacity="0.3"/><circle cx="1620" cy="{FY-20}" r="26" fill="#7CB342" stroke="{OUT}" stroke-width="7"/><path d="M1605,{FY-33} q8,-8 17,-4" stroke="#C5E1A5" stroke-width="6" fill="none" stroke-linecap="round"/>'
    # ножки стола и стульев
    for (lx, lw, ly) in ((2250, 110, 700), (2700, 70, 640), (3000, 70, 640), (2550, 60, 690)):
        if x0 - 200 < lx < x1 + 200:
            s += f'<rect x="{lx-lw/2}" y="-20" width="{lw}" height="{ly+20}" fill="#8D5B3E" stroke="{OUT}" stroke-width="{LW}"/>'
            s += f'<rect x="{lx-lw/2+10}" y="-20" width="12" height="{ly}" fill="#B07A52"/>'
            s += f'<ellipse cx="{lx}" cy="{ly}" rx="{lw*0.7}" ry="12" fill="#000" opacity="0.3"/>'
    s += f'<rect x="2150" y="-20" width="1000" height="70" fill="#7A4E34" stroke="{OUT}" stroke-width="{LW}"/>' if x0 < 3200 and x1 > 2100 else ""
    # игрушечная мышь (тень на стене — страшная)
    if x0 - 400 < 3500 < x1 + 400:
        if mouse_shadow > 0:
            sh = mouse_shadow
            s += (f'<g opacity="{0.75*sh:.2f}"><ellipse cx="3500" cy="360" rx="330" ry="200" fill="#0A0C18"/><circle cx="3260" cy="250" r="90" fill="#0A0C18"/>'
                  f'<circle cx="3300" cy="160" r="60" fill="#0A0C18"/><path d="M3830,400 Q4000,300 4060,140" stroke="#0A0C18" stroke-width="30" fill="none" stroke-linecap="round"/></g>')
        s += toy_mouse(3500, FY + 10, 0.5)
    # док-станция пылесоса
    if dock and x0 - 400 < 4300 < x1 + 400:
        s += f'<path d="M4180,{FLOOR_TOP-10} L4180,{FLOOR_TOP-150} Q4300,{FLOOR_TOP-190} 4420,{FLOOR_TOP-150} L4420,{FLOOR_TOP-10} Z" fill="#2E333B" stroke="{OUT}" stroke-width="{LW}"/>'
        s += f'<circle cx="4300" cy="{FLOOR_TOP-110}" r="10" fill="#3DDC84" opacity="{0.4 + 0.6 * (int(t*2)%2)}"/>'
        s += f'<rect x="4150" y="{FLOOR_TOP-14}" width="300" height="30" rx="8" fill="#22262C" stroke="{OUT}" stroke-width="6"/>'
    # дверной проём в прихожую
    if x0 - 300 < 4900 < x1 + 300:
        s += f'<rect x="4800" y="-20" width="1500" height="{FLOOR_TOP-50}" fill="#1A1E34"/>'
        s += f'<rect x="4780" y="-20" width="50" height="{FLOOR_TOP+10}" fill="#6E5848" stroke="{OUT}" stroke-width="{LW}"/>'
        s += f'<rect x="4830" y="{FLOOR_TOP}" width="1400" height="{H-FLOOR_TOP+10}" fill="#3C3F55"/>'
        for k in range(17, 22):
            s += f'<line x1="{k*300-260}" y1="{FLOOR_TOP}" x2="{k*300-420}" y2="{H}" stroke="#2D3044" stroke-width="5"/>'
        for y in (720, 820, 960):
            s += f'<line x1="4830" y1="{y}" x2="{FW+10}" y2="{y}" stroke="#2D3044" stroke-width="5"/>'
    # гигантский ботинок
    if x0 - 500 < 5250 < x1 + 500:
        s += boot(5250, FY + 30, 0.72)
    # мусорное ведро
    if x0 - 500 < BIN_X < x1 + 500:
        s += pedal_bin(BIN_X, FY + 20, lid=bin_lid)
    # свет от Палыча — тёплая дорожка на полу
    if beam > 0:
        s += f'<polygon points="{x0-10},{FLOOR_TOP+20} {x1+10},{FLOOR_TOP+40} {x1+10},{H+10} {x0-10},{H+10}" fill="url(#beamF)" opacity="{beam*0.75:.2f}"/>'
        for i in range(26):
            mx = (i * 241 + t * 25 * (1 + i % 3)) % FW
            if x0 < mx < x1:
                my = 200 + (i * 137) % 600 + 20 * math.sin(t + i)
                s += f'<circle cx="{mx:.0f}" cy="{my:.0f}" r="{2 + i % 3}" fill="#FFF3C4" opacity="{beam*0.7:.2f}"/>'
    else:
        s += f'<rect x="{x0-10}" y="0" width="{x1-x0+20}" height="{H}" fill="#05081A" opacity="0.45"/>'
    if dark > 0:
        s += f'<rect x="{x0-10}" y="-100" width="{x1-x0+20}" height="{H+200}" fill="#02040E" opacity="{dark:.2f}"/>'
    if red > 0:
        s += f'<rect x="{x0-10}" y="-100" width="{x1-x0+20}" height="{H+200}" fill="#FF2A2A" opacity="{red:.2f}"/>'
    return s


BIN_X = 5800


def towel_strip(x, y0, y1, w=120):
    """кухонное полотенце в красную клетку, висит вертикально"""
    s = f'<path d="M{x-w/2},{y0} L{x+w/2},{y0} L{x+w/2+6},{y1} Q{x},{y1+20} {x-w/2-6},{y1} Z" fill="#F4F1EA" stroke="{OUT}" stroke-width="{LW}"/>'
    for yy in range(int(y0) + 30, int(y1) - 10, 90):
        s += f'<rect x="{x-w/2+2}" y="{yy}" width="{w-4}" height="26" fill="#E04A3A" opacity="0.85"/>'
    s += f'<rect x="{x-14}" y="{y0}" width="28" height="{y1-y0}" fill="#E04A3A" opacity="0.5"/>'
    return s


def toy_mouse(x, base, s=1.0, t=0.0):
    g = f'<g transform="translate({x},{base}) scale({s})">'
    g += f'<ellipse cx="0" cy="8" rx="170" ry="18" fill="#000" opacity="0.3"/>'
    g += f'<path d="M150,-20 Q260,-40 280,-120" stroke="#E57373" stroke-width="12" fill="none" stroke-linecap="round"/>'
    g += f'<path d="M-150,0 Q-160,-150 0,-160 Q150,-160 160,0 Z" fill="#9E9E9E" stroke="{OUT}" stroke-width="{LW}"/>'
    g += f'<circle cx="-120" cy="-150" r="44" fill="#BDBDBD" stroke="{OUT}" stroke-width="{LW}"/><circle cx="-120" cy="-150" r="22" fill="#F8BBD0"/>'
    g += f'<circle cx="-160" cy="-70" r="12" fill="{OUT}"/><circle cx="-200" cy="-40" r="12" fill="#E57373" stroke="{OUT}" stroke-width="4"/>'
    a = t * 6
    g += f'<g transform="translate(40,-160) rotate({math.degrees(a)%360:.0f})"><rect x="-6" y="-50" width="12" height="50" fill="#F5B82E" stroke="{OUT}" stroke-width="4"/><ellipse cx="0" cy="-60" rx="40" ry="18" fill="#F5B82E" stroke="{OUT}" stroke-width="5"/></g>'
    g += '</g>'
    return g


def boot(x, base, s=1.0):
    g = f'<g transform="translate({x},{base}) scale({s})">'
    g += f'<ellipse cx="0" cy="6" rx="330" ry="22" fill="#000" opacity="0.35"/>'
    g += f'<path d="M-250,0 L-250,-560 L-40,-560 L-30,-220 Q160,-230 290,-120 Q330,-60 300,0 Z" fill="#6D4C41" stroke="{OUT}" stroke-width="{LW*1.2}" stroke-linejoin="round"/>'
    g += f'<rect x="-262" y="-36" width="580" height="40" rx="14" fill="#3E2723" stroke="{OUT}" stroke-width="{LW}"/>'
    for i in range(5):
        y = -500 + i * 60
        g += f'<line x1="-60" y1="{y}" x2="-200" y2="{y+20}" stroke="#D7CCC8" stroke-width="10" stroke-linecap="round"/>'
    g += f'<path d="M-230,-540 L-230,-80" stroke="#8D6E63" stroke-width="16" stroke-linecap="round"/>'
    g += '</g>'
    return g


def pedal_bin(x, base, lid=0.0, s=1.0):
    """высокое ведро с педалью; lid 0..1 — крышка открыта"""
    g = f'<g transform="translate({x},{base}) scale({s})">'
    g += f'<ellipse cx="0" cy="6" rx="300" ry="26" fill="#000" opacity="0.35"/>'
    g += f'<path d="M-250,-900 L250,-900 L225,0 L-225,0 Z" fill="#9AA5B1" stroke="{OUT}" stroke-width="{LW*1.3}" stroke-linejoin="round"/>'
    g += f'<path d="M-200,-880 L-180,-20" stroke="#C9D3DC" stroke-width="22" stroke-linecap="round"/>'
    g += f'<path d="M-250,-900 L250,-900" stroke="#1E1E1E" stroke-width="{LW}"/>'
    g += f'<rect x="-90" y="-60" width="180" height="40" rx="12" fill="#5E6873" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
    g += f'<rect x="-120" y="{-20 + 14*lid:.0f}" width="240" height="34" rx="10" fill="#3E464F" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
    a = -70 * lid
    g += f'<g transform="rotate({a:.1f} 250 -905)"><path d="M-262,-905 Q0,-990 262,-905 Z" fill="#7F8A96" stroke="{OUT}" stroke-width="{LW*1.2}" stroke-linejoin="round"/></g>'
    g += '</g>'
    return g


# ------------------------------------------------------------ стена-обрыв: столешница сбоку (высокий мир 1920x2400)
CW_H = 1950
CW_TOP = 420   # уровень верха столешницы
CW_FLOOR = 1630   # 90 см столешницы ≈ 1210 px при масштабе героев «на полу»
TOWEL_X = 760


def cliff_bg(t, towel_sway=0.0):
    s = f'<rect width="{W}" height="{CW_H}" fill="#262C48"/>'
    s += f'<rect x="0" y="0" width="{W}" height="{CW_TOP}" fill="#2E3557"/>'
    s += "".join(f'<rect x="{x}" y="0" width="14" height="{CW_TOP}" fill="#283050"/>' for x in range(30, W, 100))
    s += f'<rect x="-20" y="{CW_TOP}" width="1500" height="80" fill="#5C4433" stroke="{OUT}" stroke-width="{LW*1.3}"/>'
    s += f'<rect x="-20" y="{CW_TOP+80}" width="1500" height="{CW_FLOOR-CW_TOP-80}" fill="#5A463B" stroke="{OUT}" stroke-width="{LW*1.3}"/>'
    for (x, y, w_, h_) in ((40, CW_TOP + 130, 640, 950), (760, CW_TOP + 130, 660, 950)):
        s += f'<rect x="{x}" y="{y}" width="{w_}" height="{h_}" rx="26" fill="#64524B" stroke="{OUT}" stroke-width="{LW*1.1}"/>'
    s += f'<rect x="620" y="{CW_TOP+180}" width="30" height="170" rx="15" fill="{OUT}"/><rect x="800" y="{CW_TOP+180}" width="30" height="170" rx="15" fill="{OUT}"/>'
    s += f'<rect x="-20" y="{CW_FLOOR-120}" width="1500" height="120" fill="#2A2230" stroke="{OUT}" stroke-width="{LW}"/>'
    # пол
    s += f'<rect x="-20" y="{CW_FLOOR}" width="{W+40}" height="{CW_H-CW_FLOOR+10}" fill="#4A3A2E" stroke="{OUT}" stroke-width="{LW}"/>'
    for y in (CW_FLOOR + 30, CW_FLOOR + 80):
        s += f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="#3A2C22" stroke-width="5"/>'
    # справа — тёмная глубина кухни и Палыч вдали
    s += f'<rect x="1480" y="{CW_TOP}" width="460" height="{CW_FLOOR-CW_TOP}" fill="#1D2240"/>'
    s += f'<g opacity="0.75">' + palych(1540, CW_FLOOR - 1480 * 0.9, dict(eyes="half", brows="flat", mouth="line"), s=0.9) + '</g>'
    # полотенце: висит на ручке духовки у края
    s += f'<rect x="{TOWEL_X-90}" y="{CW_TOP+70}" width="180" height="26" rx="13" fill="#AEB7BF" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
    s += f'<g transform="rotate({towel_sway:.2f} {TOWEL_X} {CW_TOP+80})">' + towel_strip(TOWEL_X, CW_TOP + 80, CW_TOP + 760, 170) + '</g>'
    s += f'<rect width="{W}" height="{CW_H}" fill="#0B1030" opacity="0.25"/>'
    s += f'<polygon points="1100,0 1500,0 900,{CW_H} 400,{CW_H}" fill="url(#moonShaft)" opacity="0.25"/>'
    return s


# ------------------------------------------------------------ внутри ведра
def bin_inside_bg(t, red=0.0):
    s = f'<rect width="{W}" height="{H}" fill="url(#binWall)"/>'
    s += f'<ellipse cx="960" cy="40" rx="700" ry="150" fill="#DCE8FF" opacity="0.18"/>'
    s += f'<polygon points="560,-20 1360,-20 1500,{H} 420,{H}" fill="url(#moonShaft)" opacity="0.6"/>'
    # пакет — складки
    s += f'<path d="M0,620 Q300,560 520,640 Q760,700 960,630 Q1200,560 1420,650 Q1650,720 1920,610 L1920,1080 L0,1080 Z" fill="#23262C" stroke="{OUT}" stroke-width="{LW}"/>'
    for (a, b) in ((180, 760), (700, 820), (1250, 780), (1650, 840)):
        s += f'<path d="M{a},{b} q60,-40 140,-10" stroke="#4A505B" stroke-width="10" fill="none" stroke-linecap="round"/>'
    # мусор
    s += f'<g transform="translate(400,770) rotate(-15)"><path d="M-90,0 Q-40,-120 0,-110 Q40,-120 90,0 Q40,-50 0,-50 Q-40,-50 -90,0 Z" fill="#F4D154" stroke="{OUT}" stroke-width="{LW*0.8}"/></g>'
    s += f'<g transform="translate(1450,760)"><path d="M-60,0 Q-70,-80 0,-90 Q70,-80 60,0 Q30,20 0,10 Q-30,20 -60,0 Z" fill="#F3E3C4" stroke="{OUT}" stroke-width="{LW*0.8}"/><path d="M0,-90 q6,-30 20,-36" stroke="#6D4C41" stroke-width="8" fill="none"/><path d="M-50,-30 Q0,-55 50,-30" fill="#E04A3A" opacity="0.6"/></g>'
    s += f'<g transform="translate(1700,720) rotate(12)"><path d="M-70,0 L-55,-120 L55,-120 L70,0 Z" fill="#fff" stroke="{OUT}" stroke-width="{LW*0.8}"/><rect x="-60" y="-140" width="120" height="26" rx="5" fill="#81C784" stroke="{OUT}" stroke-width="5"/></g>'
    s += f'<g transform="translate(230,700) rotate(-25)"><path d="M-80,-40 L-20,-90 L60,-70 L90,0 L30,50 L-60,30 Z" fill="#ECEFF1" stroke="{OUT}" stroke-width="{LW*0.7}" stroke-linejoin="round"/><path d="M-40,-30 L40,-20 M-20,10 L50,20" stroke="#B0BEC5" stroke-width="5"/></g>'
    # банановая кожура — «трон» Пузи
    s += f'<g transform="translate(960,900)"><path d="M-220,0 Q-260,-60 -200,-90 Q-120,-40 -60,-30 L60,-30 Q120,-40 200,-90 Q260,-60 220,0 Z" fill="#F4D154" stroke="{OUT}" stroke-width="{LW}" stroke-linejoin="round"/><path d="M-160,-40 Q-100,-10 0,-10 Q100,-10 160,-40" stroke="#C9A227" stroke-width="7" fill="none"/></g>'
    s += f'<rect width="{W}" height="{H}" fill="#0B1030" opacity="0.18"/>'
    if red > 0:
        s += f'<rect width="{W}" height="{H}" fill="#FF2A2A" opacity="{red:.2f}"/>'
    return s


# ------------------------------------------------------------ экранные элементы
def letterbox(k=1.0, hgt=70):
    h = hgt * k
    return f'<rect x="0" y="0" width="{W}" height="{h:.0f}" fill="#000"/><rect x="0" y="{H-h:.0f}" width="{W}" height="{h:.0f}" fill="#000"/>'


def vignette(op=1.0):
    return f'<rect width="{W}" height="{H}" fill="url(#vign)" opacity="{op:.2f}"/>'


def title_text(text, x, y, size, color="url(#titleG)", rot=0, k=1.0, stroke=14, op=1.0, weight=800):
    return (f'<g opacity="{op:.2f}" transform="translate({x},{y}) scale({k:.3f}) rotate({rot})"><text x="0" y="0" font-family="{SUBFONT}" font-weight="{weight}" font-size="{size}" '
            f'text-anchor="middle" fill="{color}" stroke="{OUT}" stroke-width="{stroke}" paint-order="stroke" stroke-linejoin="round">{esc(text)}</text></g>')


def truck_icon(x, y, s=1.0, c="#3E8E41"):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-34" y="-26" width="44" height="26" rx="3" fill="{c}" stroke="{OUT}" stroke-width="4"/>'
            f'<rect x="10" y="-20" width="22" height="20" rx="4" fill="#F5B82E" stroke="{OUT}" stroke-width="4"/>'
            f'<circle cx="-20" cy="2" r="7" fill="{OUT}"/><circle cx="20" cy="2" r="7" fill="{OUT}"/></g>')


def hud(value, t=0.0, alarm=False, k=1.0):
    """плашка «До мусоровоза 4:13» в правом верхнем углу"""
    x, y = 1560, 40
    c = "#FF5A4E" if alarm and int(t * 4) % 2 == 0 else "#FFFFFF"
    s = f'<g transform="translate({x},{y}) scale({k:.3f})">'
    s += f'<rect x="0" y="0" width="330" height="96" rx="22" fill="#11142A" opacity="0.82" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3"/>'
    s += truck_icon(52, 62, 1.15)
    s += f'<text x="100" y="36" font-family="{SUBFONT}" font-weight="700" font-size="24" fill="#B9C2E0">ДО МУСОРОВОЗА</text>'
    s += f'<text x="100" y="80" font-family="{SUBFONT}" font-weight="800" font-size="46" fill="{c}">{esc(value)}</text>'
    s += '</g>'
    return s


def fade(op):
    return f'<rect width="{W}" height="{H}" fill="#000" opacity="{max(0,min(1,op)):.2f}"/>' if op > 0.001 else ""


def speed_lines(t, n=18, color="#FFFFFF", op=0.5, dirx=-1):
    s = ""
    for i in range(n):
        y = (i * 131) % H
        x = ((i * 377 + t * 2400) % (W + 600)) - 300
        if dirx < 0:
            x = W - x
        s += f'<line x1="{x:.0f}" y1="{y}" x2="{x + 220*dirx*-1:.0f}" y2="{y}" stroke="{color}" stroke-width="{4 + i % 3}" opacity="{op}" stroke-linecap="round"/>'
    return s


def confetti(t, n=60, seed=0):
    cols = ("#FF5A4E", "#FFD43B", "#4CD964", "#5AC8FA", "#FF4F81", "#B388FF")
    s = ""
    for i in range(n):
        x = (i * 173 + seed * 59) % W + 30 * math.sin(t * 2 + i)
        y = -40 + ((i * 97 + t * (260 + i % 5 * 40)) % (H + 80))
        a = (t * 200 + i * 40) % 360
        s += f'<rect x="{x:.0f}" y="{y:.0f}" width="16" height="9" fill="{cols[i%6]}" transform="rotate({a:.0f} {x:.0f} {y:.0f})"/>'
    return s
