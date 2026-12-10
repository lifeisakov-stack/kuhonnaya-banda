# «Кухонная банда» — длинная серия «Операция „Пузя“» (16:9, ~6–7 мин).
# Сборка: cd grafika && KB_AUDIO=<папка с O01.wav…> KB_WORK=<work> python3 operaciya_puzya.py [--preview N] [--only i:j]
import sys, os, math, json, hashlib, subprocess, shutil
sys.path.insert(0, os.path.dirname(__file__))
from mir169 import *
import anim
from anim import Shot, SR, FPS, WORK, word_times, duck, click, bang, whoosh, pop, snore, whistle, tone_sweep
from episodes import blink, talkm, alarm, heartbeat, crickets, scratch, gliss, chime, ding, sad_horn
from zvuk169 import *
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = {r[0]: r[2] for r in json.load(open(os.path.join(HERE, "..", "operaciya_puzya_lines.json")))}
anim.FX.update(anim.FX_DEFAULT)
anim.FX["baby"] = 1.42          # малыши — голос Пузи выше и быстрее

VS = 0.87      # пылесос Ø35 см рядом с чайником 24 см
HEROES = ("kipish", "tosha", "puzya", "kapa")
PH = dict(kipish=0.0, tosha=1.3, puzya=2.1, kapa=0.7, palych=1.7)
OPEN_M = dict(kipish="open", tosha="open", puzya="open", kapa="lopen", palych="open")


def E(eyes="open", mouth="line", brows="none", look=(0, 0), **kw):
    d = dict(eyes=eyes, mouth=mouth, brows=brows, look=look)
    d.update(kw)
    return d


def hop(t, speed=2.4, amp=36):
    return -abs(math.sin(t * math.pi * speed)) * amp


def bob(st, amp=12):
    return -abs(math.sin(st["t"] * 11)) * amp if st["talk"] or st["speaking"] else 0


def S(build, line=None, who=None, dur=None, sfx=(), lead=0.15, tail=0.4, music=None, sub=True, fin=0.0, fout=0.0, lb=0.0, text=None):
    sh = Shot(build, line, who, text or (TEXT[line] if line else None), dur=dur, sfx=sfx, lead=lead, tail=tail, music=music)
    sh.sub, sh.fin, sh.fout, sh.lb = sub, fin, fout, lb
    sh.scene = getattr(build, "__qualname__", "x")
    sh.glide = False
    sh.tr = None
    PREV_KF[0] = None
    return sh


PREV_KF = [None]   # (mode, конечный focus) предыдущего кухонного плана — для плавного проезда камеры
GLIDE = 0.5


def _glide(pf, f, st):
    """плавный переезд камеры из прошлого плана в новый за первые GLIDE с"""
    if not pf:
        return f
    q = ease(min(1.0, st["t"] / GLIDE))
    z = math.exp(math.log(pf[2]) + (math.log(f[2]) - math.log(pf[2])) * q)
    return (pf[0] + (f[0] - pf[0]) * q, pf[1] + (f[1] - pf[1]) * q, z)


def _kchain(sh, mode, focus, dz):
    """связать кухонный план с предыдущим: тот же режим и статичные планы → проезд камеры вместо склейки"""
    prev = PREV_KF[0]
    pf = None
    if prev and prev[0] == mode and not callable(focus) and prev[1] != tuple(focus):
        pf = prev[1]
        sh.glide = True
    sh.scene = "kitchen:" + mode
    PREV_KF[0] = (mode, (focus[0], focus[1], focus[2] * (1 + dz))) if not callable(focus) else None
    return pf


def V(v, st):
    return v(st) if callable(v) else v


# ================================================================ кухня: универсальный план с диалогом
def kitchen_scene(st, who, mode, ex, focus, clock="18:40", lamp=False, fridge=0.0, pal_ex=None, offs=None, hide=(),
                  extra_bg=None, extra_fg=None, extra_scr=None, hudv=None, red=0.0, pack=None, zzz_on=(), truck=None, shk=0.0):
    t = st["t"]
    offs = offs or {}
    w = kitchen_bg(mode, t, clock, truck=V(truck, st))
    if extra_bg:
        w += extra_bg(st)
    if pack is not None:
        w += sponge_pack(*V(pack, st)) if isinstance(V(pack, st), tuple) else ""
    for h in HEROES:
        if h in hide:
            continue
        e = V(ex.get(h, E(mouth="smile")), st)
        if e is None:
            continue
        e = blink(st, e, 3.1 + PH[h] * 0.3, PH[h])
        ox, oy = V(offs.get(h, (0, 0)), st)
        dy = oy
        if h == who:
            e = talkm(st, e, OPEN_M[h])
            dy += bob(st, 12)
        w += hero(h, POS[h] + ox, CYW, e, dy)
        if h in zzz_on:
            w += zzz(POS[h] + ox + 60, CYW - 280, 0.7) if int(t * 1.5 + PH[h]) % 2 == 0 else zzz(POS[h] + ox + 60, CYW - 270, 0.66)
    pe = V(pal_ex, st) or E("half", "line", "flat")
    pe = blink(st, pe, 4.0, PH["palych"])
    if who == "palych":
        pe = talkm(st, pe, "open")
    fo = V(fridge, st)
    w += pal(pe, open_door=fo > 0.3)
    if extra_fg:
        w += extra_fg(st)
    w += night_light(mode, lamp=lamp, fridge=fo, red=V(red, st), t=t)
    fx, fy, z = V(focus, st)
    out = cam(w, fx, fy, z, KW)
    if shk:
        out = shake(out, V(shk, st), t)
    if extra_scr:
        out += extra_scr(st)
    if hudv:
        out += hud(V(hudv, st), t)
    return out


def KL(line, who, mode, ex, focus, music=None, sfx=(), lead=0.15, tail=0.35, dz=0.04, sub=True, fin=0, fout=0, lb=0, **kw):
    """реплика на кухне; focus — (fx, fy, z) с лёгким наездом dz"""
    box = [None]
    def b(st):
        f = V(focus, st)
        f = (f[0], f[1], f[2] * (1 + dz * ease(st["p"])))
        return kitchen_scene(st, who, mode, ex, _glide(box[0], f, st), **kw)
    sh = S(b, line, who, music=music, sfx=sfx, lead=lead, tail=tail, sub=sub, fin=fin, fout=fout, lb=lb)
    box[0] = _kchain(sh, mode, focus, dz)
    return sh


def KS(dur, mode, ex, focus, music=None, sfx=(), dz=0.04, fin=0, fout=0, lb=0, **kw):
    """немой план на кухне"""
    box = [None]
    def b(st):
        f = V(focus, st)
        f = (f[0], f[1], f[2] * (1 + dz * ease(st["p"])))
        return kitchen_scene(st, None, mode, ex, _glide(box[0], f, st), **kw)
    sh = S(b, dur=dur, music=music, sfx=sfx, fin=fin, fout=fout, lb=lb)
    box[0] = _kchain(sh, mode, focus, dz)
    return sh


# планы камеры на кухне
WIDE = (960, 540, 1.0)
C_K = (300, 600, 2.0)
C_T = (520, 600, 2.0)
C_P = (790, 650, 2.5)
C_KA = (1100, 560, 1.75)
C_PAL = (PAL_FACE[0], 330, 1.6)
KT = (380, 600, 1.55)
TP = (650, 610, 1.6)
PKA = (950, 590, 1.55)
KAPAL = (1360, 440, 1.1)
LEFT3 = (520, 580, 1.3)

# эмоции
HAPPY = E("happy", "smile")
SMUG = E("half", "smirk", "smug")
WIDE_E = E("wide", "o", "arch")
SCARED = E("wide", "o", "worried", sweat=True)
ANGRY = E("open", "line", "angry", vein=True)
SAD = E("open", "frown", "worried")
SLEEP = E("closed", "line")
SNORE = E("closed", "snore")
HEART = E("heart", "smile")


# ================================================================ пол: герои в мире пола
def on_floor(h, x, base, ex, dy=0, k=FK):
    return hero(h, x, base, ex, dy, k=k)


def floor_shot(st, fx, fy, z, heroes, beam=1.0, extra=None, scr=None, hudv=None, dark=0.0, red=0.0, shk=0.0, **kw):
    """heroes: [(who, x, base, ex, dy, s)]"""
    t = st["t"]
    fg = ""
    for (h, x, base, e, dy, s_) in heroes:
        e = blink(st, e, 3.0 + PH.get(h, 0) * 0.3, PH.get(h, 0))
        fg += on_floor(h, x, base, e, dy, s_)
    if extra:
        fg = extra(st, fg)
    out = floor_view(t, fx, fy, z, fg, beam=beam, dark=dark, **kw)
    if red:
        out += f'<rect width="{W}" height="{H}" fill="#FF2A2A" opacity="{red:.2f}"/>'
    if shk:
        out = shake(out, shk, t)
    if scr:
        out += scr(st)
    if hudv:
        out += hud(hudv, t)
    return out


def spk(st, who, h, e):
    """если говорит h — открыть рот и подпрыгнуть"""
    if h == who:
        return talkm(st, e, OPEN_M[h]), bob(st, 10)
    return e, 0


# ================================================================ титры
def main_title(st):
    t = st["t"]
    ex = dict(kipish=E("open", "smile", "angry"), tosha=E("half", "smirk", "smug"), puzya=E("open", "smile", "worried"), kapa=E("open", "lsmile", "arch"))
    w = kitchen_bg("night", t, "02:47") + light_rays(960, 380, t, 18, 120, 1400, "#FFE7A3", 0.10)
    for h in HEROES:
        w += hero(h, POS[h] + 40, CYW, ex[h], hop(t + PH[h], 0.6, 6))
    w += pal(E("half", "smirk", "arch"), open_door=True) + night_light("night", fridge=1.0)
    out = cam(w, 960, 560, 1.12 - 0.08 * ease(st["p"]), KW)
    out += f'<rect width="{W}" height="{H}" fill="#05081A" opacity="0.5"/>'
    q = ease(t / 0.6)
    out += title_text("КУХОННАЯ БАНДА", 960, 330, 64, "#FFFFFF", 0, 0.9 + 0.1 * q, 10, q)
    q2 = ease((t - 0.5) / 0.5)
    if t > 0.5:
        out += title_text("ОПЕРАЦИЯ «ПУЗЯ»", 960, 500, 170, "url(#titleG)", -3, 1.4 - 0.4 * q2, 18, q2)
    if t > 1.1:
        out += sparkle(420, 440, 26) + sparkle(1500, 380, 20) + sparkle(1430, 560, 14)
    return out + letterbox(1)


def text_card(text, sub_=None):
    def b(st):
        t = st["t"]
        out = f'<rect width="{W}" height="{H}" fill="#06081A"/>'
        out += snowfall(0, 0, W, H, t, 40, 3, 0.25)
        n = int(len(text) * min(1, t / 0.9))
        out += title_text(text[:n], 960, 560, 72, "#FFFFFF", 0, 1, 0, 1, 700)
        if sub_:
            out += title_text(sub_, 960, 640, 40, "#9AA6CF", 0, 1, 0, ease((t - 0.9) / 0.3), 700)
        return out
    return b


def chapter(n, name, hudv=None, dur=2.3, music=None, sfx=None):
    def b(st):
        t = st["t"]
        out = f'<rect width="{W}" height="{H}" fill="#070A1E"/>' + light_rays(960, 540, t, 16, 60, 1300, "#2A3266", 0.35)
        out += snowfall(0, 0, W, H, t, 40, n, 0.35)
        q = ease(t / 0.45)
        out += title_text(f"ГЛАВА {n}", 960, 420, 46, "#FFD43B", 0, 1, 8, q, 800)
        out += title_text(name, 960, 560, 128, "#FFFFFF", -2, 1.25 - 0.25 * q, 14, q)
        if hudv:
            out += f'<g opacity="{ease((t-0.5)/0.3):.2f}">' + truck_icon(860, 690, 1.4, "#3E8E41") + title_text(hudv, 1000, 712, 62, "#FF6B5E", 0, 1, 8, 1) + '</g>'
        return out
    snd = [(0.0, boom(0.5)), (0.05, whoosh(0.5))] if sfx is None else sfx
    return S(b, dur=dur, sfx=snd, fin=0.25, fout=0.3, music=music)


# ================================================================ СЕРИЯ
def build_shots():
    shots = []
    A = shots.append
    PK = lambda st: (935, CYW, 0.24)     # упаковка губок лежит у Пузи

    # ---------- ХОЛОДНОЕ ОТКРЫТИЕ (кусок погони из середины)
    def c_dark(st):
        t, p = st["t"], st["p"]
        mood = "sleep" if t < 1.4 else "angry"
        z = 1.0 + 0.6 * ease(p)
        def ex(st_, fg):
            return fg + robot_vacuum(4300, FY - 140, VS, mood, dirty=True, t=t, glow=True)
        out = floor_shot(st, 4300, 720, z, [], beam=0.4, extra=ex, dark=0.55 if t < 1.4 else 0.35)
        if t >= 1.4:
            out += f'<rect width="{W}" height="{H}" fill="#FF2A2A" opacity="{0.10 + 0.08*math.sin(t*20):.2f}"/>'
        return out + letterbox(1)
    vac_sfx = [(0.0, heartbeat(3, 0.6)), (1.2, hum(1.5, 50, 160, 0.3)), (1.4, beep_angry())]

    def k_scream(st, who="kipish"):
        t = st["t"]
        ke, kdy = spk(st, who, "kipish", E("wide", "open" if who == "kipish" else "o", "worried", sweat=True, look=(1, 0)))
        te, tdy = spk(st, who, "tosha", E("wide", "o", "worried", look=(1, 0)))
        if who == "tosha":
            te = dict(te, eyes="open", brows="angry")
        H_ = [("kipish", 4530, FY, ke, kdy, FK), ("tosha", 4720, FY, te, tdy, FK)]
        def ex(st_, fg):
            return robot_vacuum(4250 + 60 * st["p"], FY - 60, VS, "angry", dirty=True, t=t) + fg
        return floor_shot(st, 4560, 760, 1.9, H_, beam=0.7, extra=ex, red=0.18, shk=6) + letterbox(1)

    def t_run(st):
        t = st["t"]
        te, tdy = spk(st, "tosha", "tosha", E("open", "open", "angry", look=(1, 0)))
        run = max(0, t - 0.7)
        H_ = [("kipish", 4530 + run * 600, FY, E("wide", "open", "worried", sweat=True), hop(run, 4, 40), FK),
              ("tosha", 4720 + run * 600, FY, te, tdy + hop(run + 0.1, 4, 40), FK)]
        def ex(st_, fg):
            return robot_vacuum(4300 + run * 450, FY - 60, VS, "angry", dirty=True, t=t) + fg
        return floor_shot(st, 4600 + run * 520, 720, 1.5, H_, beam=0.7, extra=ex, red=0.15, shk=8) + letterbox(1)

    A(S(c_dark, dur=2.8, sfx=vac_sfx, music="drama", lb=1))
    A(S(lambda st: k_scream(st, "kipish"), "O01", "kipish", lead=0.05, tail=0.15, lb=1, sfx=[(0, hum(1.4, 140, 160, 0.2))]))
    A(S(t_run, "O02", "tosha", lead=0.05, tail=0.9, lb=1, sfx=[(0.6, hum(1.2, 160, 200, 0.25)), (0.7, hops(4, 0.15))], fout=0.25))
    A(S(main_title, dur=4.2, sfx=[(0.0, boom(0.9)), (0.5, taiko(0.7)), (0.55, sparkle_snd())], music="epic", fin=0.2, fout=0.3))
    A(S(text_card("За восемь часов до этого…"), dur=2.2, sfx=[(0.0, typewriter(12, 0.07))], music="none", fin=0.1, fout=0.25))

    # ---------- ГЛАВА 1. НОВЫЕ ГУБКИ (вечер)
    A(chapter(1, "НОВЫЕ ГУБКИ", music="none"))
    EVE = dict(mode="eve", lamp=True, clock="18:40")
    base_eve = dict(kipish=E(mouth="smile"), tosha=E(mouth="smile"), puzya=E(mouth="smile"), kapa=E(mouth="lsmile", _steam=2))
    A(KS(3.4, ex=base_eve, focus=lambda st: (960, 560, 1.0 + 0.06 * ease(st["p"])), music="warm", fin=0.4, dz=0, **EVE))
    A(KL("O03", "kipish", ex=dict(base_eve, kipish=E("open", "smile", "smug", _steam=2), tosha=E("half", "line", "flat", look=(-1, 0))), focus=KT, music="play", **EVE))
    A(KL("O04", "tosha", ex=dict(base_eve, kipish=E("open", "line", "angry", look=(1, 0)), tosha=E("half", "smirk", "smug", look=(-1, 0), _shine=True)), focus=KT, **EVE))
    A(KL("O05", "puzya", ex=dict(base_eve, kipish=E("open", "line", "angry", look=(1, 0)), tosha=E("open", "line", "angry", look=(-1, 0)), puzya=E("open", "smile", "worried")), focus=TP, **EVE))
    A(KL("O06", "kipish", ex=dict(base_eve, kipish=E("open", "line", "angry", look=(1, 0)), tosha=E("open", "line", "angry", look=(1, 0)), puzya=E("wide", "o", "worried", look=(-1, 0))),
         focus=LEFT3, offs=dict(puzya=(0, 6)), **EVE))

    def drop_pack(st):
        t = st["t"]
        y = -300 + (CYW + 300) * min(1, (t / 0.45) ** 2)
        if t > 0.45:
            y = CYW - abs(math.sin((t - 0.45) * 9)) * 30 * math.exp(-(t - 0.45) * 5)
        return (935, y, 0.24)
    jump = lambda st: (0, -50 * math.exp(-max(0, st["t"] - 0.45) * 7) * (st["t"] > 0.45))
    A(KS(2.2, ex=dict(kipish=WIDE_E, tosha=WIDE_E, puzya=WIDE_E, kapa=E("wide", "o", "arch")), focus=PKA, pack=drop_pack,
         offs={h: jump for h in HEROES}, sfx=[(0.0, whoosh(0.4)), (0.45, thud(0.8)), (0.5, rustle(0.5))], music="none", **EVE))
    A(KL("O07", "kapa", ex=dict(base_eve, kapa=E("open", "lsmile", "arch", look=(-1, 0)), puzya=E("open", "o", "arch", look=(1, 0))), focus=PKA, pack=PK, music="play", **EVE))
    A(KL("O08", "tosha", ex=dict(base_eve, tosha=E("open", "o", "arch", look=(1, 0)), kipish=E("open", "o", look=(1, 0))), focus=KT, pack=PK, **EVE))
    A(KL("O09", "kipish", ex=dict(base_eve, kipish=E("wink", "smile", "smug"), tosha=HAPPY, puzya=E("open", "smile", "worried", look=(-1, 0))), focus=LEFT3, pack=PK, **EVE))
    laugh = lambda st: (0, -abs(math.sin(st["t"] * 13)) * 14)
    A(KL("O10", "tosha", ex=dict(base_eve, kipish=E("happy", "open"), tosha=E("happy", "open"), puzya=E("open", "smile", "worried", look=(-1, 0))),
         focus=LEFT3, pack=PK, offs=dict(kipish=laugh, tosha=laugh), sfx=[(0.2, pop(600)), (0.6, pop(700))], **EVE))

    def p_fade(st):
        t = st["t"]
        e = E("open", "smile" if t < 0.8 else ("line" if t < 1.5 else "frown"), "worried", tear=max(0, min(1, (t - 1.4) / 1.0)) if t > 1.4 else 0)
        return e
    A(KS(3.0, ex=dict(base_eve, kipish=E("happy", "smile"), tosha=E("happy", "smile"), puzya=p_fade), focus=lambda st: (850, 620, 1.6 + 0.9 * ease(st["p"])), pack=PK,
         music="sad", sfx=[(0.3, piano(NOTE(69), 2.5, 0.12))], dz=0, **EVE))
    A(KL("O11", "puzya", ex=dict(base_eve, puzya=E("open", "smile", "worried", tear=1, look=(-1, 0))), focus=C_P, pack=PK, lead=0.4, tail=0.6, **EVE))
    A(KL("O12", "palych", ex=base_eve, pal_ex=E("half", "line", "flat", look=(-1, 0)), focus=C_PAL, pack=PK, **EVE))
    A(KL("O13", "kipish", ex=dict(base_eve, kipish=E("half", "smirk", "smug", look=(1, 0)), tosha=E("happy", "smile"), puzya=E("open", "frown", "worried", tear=1)),
         focus=LEFT3, pack=PK, tail=0.7, fout=0.4, **EVE))

    # ---------- ГЛАВА 2. ЗАПИСКА (ночь)
    A(chapter(2, "ЗАПИСКА", music="night"))
    NI = dict(mode="night", clock="23:47")
    sleep_all = dict(kipish=SNORE, tosha=SLEEP, puzya=E("open", "frown", "worried", tear=0.6), kapa=E("closed", "lsmile"))
    A(KS(3.4, ex=sleep_all, focus=lambda st: (900, 560, 1.0 + 0.1 * ease(st["p"])), pack=PK, zzz_on=("kipish", "tosha", "kapa"),
         pal_ex=SLEEP, sfx=[(0.3, snore(2.4) * 0.6)], fin=0.3, dz=0, **NI))

    def note_shot(st):
        t = st["t"]
        base = kitchen_scene(st, None, "night", dict(sleep_all, puzya=E("open", "line", "worried", look=(0, 1))), (850, 620, 2.2), pack=PK, pal_ex=SLEEP, clock="23:47")
        k = min(1, max(0, (t - 0.2) / max(0.5, st["dur"] - 1.2)))
        return base + f'<rect width="{W}" height="{H}" fill="#000" opacity="0.35"/>' + note_paper(960, 470, 1.6, k)
    A(S(note_shot, "O14", "puzya", sub=False, lead=0.4, tail=0.9, sfx=[(0.4, typewriter(20, 0.18) * 0.4)]))
    A(KL("O15", "puzya", ex=dict(sleep_all, puzya=E("open", "smile", "worried", tear=1, look=(-1, 0))), focus=lambda st: (700, 600, 1.6),
         pack=PK, zzz_on=("kipish", "tosha", "kapa"), pal_ex=SLEEP, lead=0.5, tail=0.8, **NI))

    def p_jump(st):
        t = st["t"]
        x = 850 + 520 * ease(t / 1.6)
        dy = hop(t, 2.5, 50) if t < 1.6 else (min(1.0, (t - 1.6) / 0.6) ** 2) * 500
        return (x - 850, dy)
    def pal_peek(st):
        return E("oneopen", "line", "flat", look=(-1, 0)) if st["t"] > 2.4 else SLEEP
    A(KS(3.6, ex=dict(sleep_all, puzya=E("open", "line", "worried")), focus=lambda st: (1050, 560, 1.15), pack=PK, zzz_on=("kipish", "tosha", "kapa"),
         offs=dict(puzya=p_jump), pal_ex=pal_peek, sfx=[(0.0, hops(5, 0.32)), (2.1, plop()), (2.5, ding() * 0.5)], fout=0.4, dz=0.02, **NI))

    # ---------- ГЛАВА 3. ТРЕВОГА
    A(chapter(3, "ТРЕВОГА", music="none"))
    NI3 = dict(mode="night", clock="02:47")
    gone = dict(kipish=E("half", "line", look=(1, 0)), tosha=SLEEP, puzya=None, kapa=E("closed", "lsmile"))
    A(KL("O16", "kipish", ex=gone, focus=LEFT3, pack=PK, zzz_on=("tosha", "kapa"), pal_ex=SLEEP, lead=0.6, fin=0.3, sfx=[(0, snore(1.0) * 0.4)], **NI3))

    def note_k(st):
        base = kitchen_scene(st, "kipish", "night", dict(gone, kipish=E("wide", "open", "worried")), (500, 600, 1.7), pack=PK, pal_ex=SLEEP, clock="02:47")
        return base + note_paper(1440, 420, 0.9, 1, 6)
    A(S(note_k, "O17", "kipish", tail=0.5))

    def alarm_red(st):
        return 0.18 if int(st["t"] * 5) % 2 == 0 else 0.04
    wake = dict(kipish=E("wide", "open", "worried", sweat=True), tosha=E("wide", "o", "arch"), puzya=None, kapa=E("wide", "lopen", "arch"))
    jolt = lambda st: (0, -40 * math.exp(-st["t"] * 6))
    A(KL("O18", "kipish", ex=wake, focus=lambda st: (700, 560, 1.15), pack=PK, red=alarm_red, pal_ex=E("wide", "o", "arch"),
         offs=dict(tosha=jolt, kapa=jolt), shk=5, sfx=[(0, alarm(4))], music="drama", **NI3))
    A(KL("O19", "tosha", ex=dict(wake, tosha=E("open", "o", "worried", look=(-1, 0))), focus=KT, pack=PK, pal_ex=E("wide", "o", "arch"), **NI3))
    A(KL("O20", "palych", ex=wake, pal_ex=E("open", "line", "flat", look=(-1, 0)), focus=C_PAL, pack=PK, **NI3))
    A(KL("O21", "tosha", ex=dict(wake, tosha=ANGRY), focus=C_T, pack=PK, pal_ex=E("half", "line", "flat"), **NI3))
    A(KL("O22", "palych", ex=wake, pal_ex=E("half", "line", "flat", look=(-1, 0)), focus=C_PAL, pack=PK, tail=1.2, sfx=[(1.4, crickets(1.0))], **NI3))
    A(KL("O23", "kapa", ex=dict(wake, kapa=E("open", "lopen", "worried", tear=0.5, look=(-1, 0))), focus=C_KA, pack=PK, music="sad", **NI3))

    def hud_in(st):
        return "4:13"
    def pal24(st):
        return E("open", "line", "arch", look=(-1, 0))
    A(KL("O24", "palych", ex=wake, pal_ex=pal24, focus=KAPAL, pack=PK, hudv=hud_in, sfx=[(0.9, ding() * 0.6)], **NI3))

    def heroic(st):
        t = st["t"]
        w = kitchen_scene(st, "tosha", "night", dict(wake, tosha=E("open", "smile", "angry", _shine=True), kipish=E("open", "o", "worried", look=(1, 0)), kapa=E("open", "lsmile", "arch", look=(-1, 0))),
                          (560, 640, 2.2 - 0.3 * ease(st["p"])), pack=PK, pal_ex=E("half", "smirk", "arch"), clock="02:47",
                          extra_bg=lambda s_: light_rays(560, CYW - 150, t, 16, 80, 900, "#FFE7A3", 0.22))
        return w + hud("4:13", t)
    A(S(heroic, "O25", "tosha", music="epic", sfx=[(0, taiko(0.7)), (0.1, sparkle_snd())], tail=0.5, lb=1))
    A(KL("O26", "kipish", ex=dict(wake, kipish=SCARED, tosha=E("open", "smile", "angry")), focus=C_K, pack=PK, hudv="4:13", shk=3, music="play", **NI3))

    def cup_slide(st):
        t = st["t"]
        x = lerp(1000, 370, ease(t / 1.2))
        return espresso_cup(x, CYW, 0.7, steam_t=t)
    A(KL("O27", "kapa", ex=dict(wake, kapa=E("open", "lsmile", "arch", _steam=2, look=(-1, 0)), kipish=E("open", "o", "worried", look=(1, 0))), focus=(800, 590, 1.3),
         pack=PK, extra_fg=cup_slide, hudv="4:13", sfx=[(0.3, whoosh(0.8) * 0.5)], **NI3))

    def gulp_shot(st):
        t = st["t"]
        e = E("closed", "o") if t < 0.9 else E("wide", "wavy", "arch", sweat=False)
        fg = (lambda s_: espresso_cup(370, CYW - 60 - 40 * ease(t / 0.4) if t < 0.9 else CYW, 0.7, None)) if t < 0.9 else (lambda s_: espresso_cup(370, CYW, 0.7))
        return kitchen_scene(st, None, "night", dict(wake, kipish=e, tosha=E("open", "o", look=(-1, 0))), C_K, pack=PK, extra_fg=fg, clock="02:47",
                             shk=(lambda s_: 0 if s_["t"] < 0.9 else 7), hudv="4:13")
    A(S(gulp_shot, dur=1.7, sfx=[(0.1, gulp()), (0.95, boing(0.5))]))

    def brave(st):
        t = st["t"]
        w = kitchen_scene(st, "kipish", "night", dict(wake, kipish=E("wide", "open", "angry", _steam=3), tosha=E("wide", "o", "arch", look=(-1, 0))), (380, 600, 2.0),
                          pack=PK, clock="02:47", extra_bg=lambda s_: light_rays(250, CYW - 150, t * 3, 16, 80, 900, "#FF8A5B", 0.25), shk=8)
        return w + title_text("СМЕЛЫЙ!", 1250, 300, 150, "#FF5A4E", -8, 1 + 0.06 * math.sin(t * 12), 14) + hud("4:13", t)
    A(S(brave, "O28", "kipish", sfx=[(0.2, whistle(1.4) * 0.4)], tail=0.5, lb=1))

    # ---------- ГЛАВА 4. СПУСК
    A(chapter(4, "СПУСК", "3:58", music="adventure"))

    def cliff(st, fy, z, heroes, sway=0.0, scr=None, hudv=None, shk=0.0):
        t = st["t"]
        w = cliff_bg(t, sway)
        for (h, x, base, e, dy) in heroes:
            e = blink(st, e, 3.0, PH[h])
            w += hero(h, x, base, e, dy, k=FK)
        out = cam(w, 960, fy, z, W, CW_H)
        if shk:
            out = shake(out, shk, t)
        if scr:
            out += scr(st)
        if hudv:
            out += hud(hudv, t)
        return out

    TOP_T, TOP_K = (TOWEL_X + 260, CW_TOP), (TOWEL_X + 520, CW_TOP)
    def edge(st):
        t, p = st["t"], st["p"]
        fy = 520 + 1300 * (ease(p / 0.55) - ease((p - 0.6) / 0.4))
        return cliff(st, fy, 1.0, [("tosha", *TOP_T, E("open", "o", "arch", look=(0, 1)), 0), ("kipish", *TOP_K, E("wide", "o", "worried", sweat=True, look=(0, 1)), 0)], hudv="3:58")
    A(S(edge, dur=3.2, sfx=[(0.2, wind(3.0, 0.25)), (1.0, gliss(False))]))

    def t_top(st, who="tosha"):
        te, tdy = spk(st, who, "tosha", E("open", "smile", "angry"))
        return cliff(st, 470, 1.6, [("tosha", *TOP_T, te, tdy), ("kipish", *TOP_K, E("open", "o", "worried", look=(-1, 0)), 0)], hudv="3:58")
    A(S(t_top, "O29", "tosha"))

    def t_slide(st):
        t = st["t"]
        q = min(1, t / 1.8)
        y = lerp(CW_TOP, CW_FLOOR, q ** 1.6)
        x = lerp(TOP_T[0], TOWEL_X, ease(t / 0.3))
        e = E("open", "open", "angry") if t < 1.8 else E("happy", "smile")
        fy = min(CW_H - 540, max(540, y - 150))
        return cliff(st, fy, 1.0, [("tosha", x, y, e, 0), ("kipish", *TOP_K, E("wide", "o", "worried"), 0)], sway=math.sin(t * 6) * 2, hudv="3:56")
    A(S(t_slide, dur=2.6, sfx=[(0.1, whoosh(1.6)), (1.8, thud(0.5))]))

    def t_bottom(st):
        te, tdy = spk(st, "tosha", "tosha", E("open", "smile", "angry", look=(0, -1)))
        return cliff(st, 1500, 0.75 if False else 1.0, [("tosha", TOWEL_X + 150, CW_FLOOR, te, tdy), ("kipish", TOWEL_X + 20, CW_TOP + 260, E("wide", "o", "worried", sweat=True, look=(0, 1)), 0)], hudv="3:52")
    def t_bottom2(st):
        t = st["t"]
        te, tdy = spk(st, "tosha", "tosha", E("open", "smile", "angry", look=(0, -1)))
        fy = lerp(CW_FLOOR - 260, CW_TOP + 300, ease(st["p"]))
        return cliff(st, fy, 1.0, [("tosha", TOWEL_X + 150, CW_FLOOR, te, tdy), ("kipish", TOWEL_X + 20, CW_TOP + 260, E("wide", "o", "worried", sweat=True, look=(0, 1)), 0)], hudv="3:52")
    A(S(t_bottom2, "O30", "tosha"))

    def k_look(st):
        ke, kdy = spk(st, "kipish", "kipish", E("wide", "o", "worried", sweat=True, look=(0, 1)))
        return cliff(st, CW_TOP + 160, 2.0, [("kipish", TOWEL_X + 20, CW_TOP + 260, ke, kdy)], hudv="3:50", shk=2)
    A(S(k_look, "O31", "kipish", tail=0.5, sfx=[(0.0, crickets(0.8))]))

    def k_fall(st):
        t, d = st["t"], st["dur"]
        q = min(1, t / (d - 0.5))
        y = lerp(CW_TOP + 260, CW_FLOOR - 150, q ** 2)
        land = t >= d - 0.5
        if land:
            y = CW_FLOOR - 150
        ke = E("wide", "open", "worried", sweat=True) if not land else E("closed", "wavy")
        te = E("open", "smile", look=(0, -1)) if not land else E("closed", "wavy", "worried")
        rot = (t * 500) % 360 if not land else 0
        ke = dict(ke, _rot=rot)
        fy = min(CW_H - 540, max(540, y - 120))
        stars = ""
        if land:
            for i in range(4):
                a = t * 5 + i * 1.57
                stars += sparkle(TOWEL_X + 150 + math.cos(a) * 120, CW_FLOOR - 330 + math.sin(a) * 30, 22)
        out = cliff(st, fy, 1.0, [("tosha", TOWEL_X + 150, CW_FLOOR, te, 0), ("kipish", TOWEL_X + 150 if land else lerp(TOWEL_X + 20, TOWEL_X + 150, q), y, ke, 0)], hudv="3:45", shk=10 if land and t < d - 0.3 else 0)
        if stars:
            out = out.replace("</g>", "</g>", 0)
            out += cam(stars, 960, fy, 1.0, W, CW_H)
        return out
    A(S(k_fall, "O32", "kipish", tail=0.6, sub=True, sfx=[(0.0, whoosh(1.2))]))
    shots[-1].sfx.append((shots[-1].dur - 0.5, bang()))

    def squash(st):
        te, tdy = spk(st, "tosha", "tosha", E("closed", "wavy", "worried"))
        stars = "".join(sparkle(TOWEL_X + 150 + math.cos(st["t"] * 5 + i * 1.57) * 120, CW_FLOOR - 330 + math.sin(st["t"] * 5 + i * 1.57) * 30, 22) for i in range(4))
        w = cliff_bg(st["t"]) + hero("tosha", TOWEL_X + 150, CW_FLOOR, te, 0, k=FK) + hero("kipish", TOWEL_X + 150, CW_FLOOR - 300, E("happy", "smile"), 0, k=FK) + stars
        return cam(w, TOWEL_X + 150, CW_FLOOR - 200, 2.0, W, CW_H) + hud("3:40", st["t"])
    A(S(squash, "O33", "tosha", tail=0.7, fout=0.3, sfx=[(0.0, chime())]))

    # ---------- ГЛАВА 5. ТЁМНЫЙ ПОЛ
    A(chapter(5, "ТЁМНЫЙ ПОЛ", "3:31", music="night"))
    KX0, TX0 = 1000, 1200

    def f_dark(st):
        ke, kdy = spk(st, "kipish", "kipish", E("wide", "o", "worried", look=(1, 0)))
        te = E("open", "line", "worried", look=(1, 0))
        return floor_shot(st, 1500, 640, 1.0 + 0.05 * st["p"], [("kipish", KX0, FY, ke, kdy, FK), ("tosha", TX0, FY, te, 0, FK)], beam=0.0, dark=0.35, hudv="3:31")
    A(S(f_dark, "O34", "kipish", fin=0.3, lead=0.5, sfx=[(0, wind(3, 0.12))]))

    def t_call(st):
        te, tdy = spk(st, "tosha", "tosha", E("open", "open", "angry", look=(-1, -1)))
        return floor_shot(st, TX0 - 50, 700, 1.9, [("kipish", KX0, FY, E("wide", "o", "worried"), 0, FK), ("tosha", TX0, FY, te, tdy, FK)], beam=0.0, dark=0.3, hudv="3:30")
    A(S(t_call, "O35", "tosha"))

    def pal_open(st):
        t = st["t"]
        fo = min(1, max(0, (t - 0.3) / 0.6))
        return kitchen_scene(st, "palych", "night", dict(kipish=None, tosha=None, puzya=None, kapa=E("wide", "lopen", "arch", look=(1, 0))), (1450, 420, 1.15),
                             fridge=fo, pal_ex=E("open", "smile", "arch", look=(-1, 1)), pack=PK, clock="02:59", hudv="3:29",
                             extra_fg=lambda s_: light_rays(1600, 800, t, 16, 100, 1200, "#FFE7A3", 0.2 * fo))
    A(S(pal_open, "O36", "palych", lead=0.6, sfx=[(0.3, click(0.6)), (0.4, magic_choir(2.4))], music="warm"))

    def beam_on(st):
        t, p = st["t"], st["p"]
        b = ease(p / 0.6)
        return floor_shot(st, lerp(1300, 2300, ease(p)), 560, 1.0, [("kipish", KX0, FY, E("wide", "o", "arch", look=(1, -1)), 0, FK), ("tosha", TX0, FY, E("wide", "o", "arch", look=(1, -1)), 0, FK)],
                          beam=b, dark=0.35 * (1 - b), hudv="3:28") + letterbox(1)
    A(S(beam_on, dur=3.6, sfx=[(0, sparkle_snd())], lb=1))

    kapal = dict(kipish=None, tosha=None, puzya=None)
    A(KL("O37", "kapa", ex=dict(kapal, kapa=E("open", "lsmile", "worried", look=(1, 0))), focus=KAPAL, fridge=1.0, pal_ex=E("open", "smile", "arch", look=(-1, 0)), pack=PK, clock="03:01", hudv="3:26", mode="night"))
    def kapa_heart(st):
        return float_hearts(1160, CYW - 380, st["t"], 3, 120, 4) if st["t"] > 1.0 else ""
    A(KL("O38", "palych", ex=dict(kapal, kapa=lambda st: E("heart", "lsmile") if st["t"] > 1.0 else E("open", "lsmile", "arch", look=(1, 0))), focus=KAPAL, fridge=1.0,
         pal_ex=E("half", "smile", "arch", look=(-1, 0)), pack=PK, clock="03:01", hudv="3:25", extra_fg=kapa_heart, tail=0.9, sfx=[(1.0, chime())], mode="night"))

    def walk(st):
        t, d = st["t"], st["dur"]
        x = lerp(1250, 2950, t / d)
        H_ = [("kipish", x, FY, E("open", "smile", look=(1, 0)), hop(t, 2.6, 34), FK), ("tosha", x + 300, FY, E("open", "smile", "angry", look=(1, 0)), hop(t + 0.15, 2.6, 34), FK)]
        return floor_shot(st, x + 300, 600, 1.0, H_, hudv="3:10")
    A(S(walk, dur=4.0, music="adventure", sfx=[(0.0, hops(13, 0.3))]))

    MX = 3050
    def mouse1(st):
        t = st["t"]
        ke, kdy = spk(st, "kipish", "kipish", E("wide", "open", "worried", sweat=True, look=(1, -1)))
        k_up = min(1, t / 0.4)
        H_ = [("tosha", MX + 300, FY, E("wide", "o", "arch", look=(1, -1)), 0, FK),
              ("kipish", lerp(MX, MX + 300, k_up), FY - 230 * ease(k_up), ke, kdy, FK)]
        return floor_shot(st, 3350, 540, 1.0, H_, mouse_shadow=1.0, shk=5, hudv="3:01")
    A(S(mouse1, "O39", "kipish", lead=0.05, music="none", sfx=[(0, scratch()), (0.1, alarm(1))]))

    def mouse2(st):
        t = st["t"]
        te, tdy = spk(st, "tosha", "tosha", E("half", "line", "flat", look=(1, 0)))
        H_ = [("tosha", MX + 300, FY, te, tdy, FK), ("kipish", MX + 300, FY - 230, E("open", "o", "worried", look=(1, 0)), 0, FK)]
        def ex(st_, fg):
            return fg + toy_mouse(3500, FY + 10, 0.8, t)
        return floor_shot(st, 3350, 640, 1.5, H_, extra=ex, hudv="3:00")
    A(S(mouse2, "O40", "tosha", sfx=[(0.1, rattle(0.8) * 0.5)]))

    def mouse3(st):
        t = st["t"]
        k_down = ease(t / 0.35)
        ke, kdy = spk(st, "kipish", "kipish", E("half", "smirk", "smug"))
        H_ = [("tosha", MX + 300, FY, E("half", "line", "flat", look=(-1, 0)), 0, FK), ("kipish", lerp(MX + 300, MX, k_down), FY - 230 * (1 - k_down), ke, kdy, FK)]
        return floor_shot(st, 3250, 680, 1.8, H_, hudv="2:55")
    A(S(mouse3, "O41", "kipish", tail=0.6, fout=0.3, sfx=[(0, plop())]))

    # ---------- ГЛАВА 6. ГУДЗИЛЛА
    A(chapter(6, "ГУДЗИЛЛА", "2:48", music="sneak"))
    VX, VB = 4300, FLOOR_TOP + 120   # пылесос спит на базе

    def vac_reveal(st):
        t = st["t"]
        te, tdy = spk(st, "tosha", "tosha", E("open", "line", "angry", look=(1, 0)))
        H_ = [("kipish", 3600, FY, E("wide", "o", "worried", look=(1, 0)), 0, FK), ("tosha", 3800, FY, te, tdy, FK)]
        def ex(st_, fg):
            return robot_vacuum(VX, VB, VS, "sleep", dirty=True, t=t) + fg
        return floor_shot(st, 4000, 560, 1.0 + 0.1 * st["p"], H_, extra=ex, hudv="2:48")
    A(S(vac_reveal, "O42", "tosha", fin=0.2))
    A(KL("O43", "palych", ex=dict(kipish=None, tosha=None, puzya=None, kapa=E("open", "lopen", "worried", look=(1, 0))), focus=C_PAL, fridge=1.0, pal_ex=E("open", "line", "angry", look=(-1, 1)),
         pack=PK, clock="03:12", hudv="2:47", mode="night", tail=0.3))

    def k_onfloor(st):
        ke, kdy = spk(st, "kipish", "kipish", E("wide", "open", "worried", sweat=True))
        H_ = [("kipish", 3600, FY, ke, kdy, FK), ("tosha", 3800, FY, E("open", "line", "worried", look=(-1, 0)), 0, FK)]
        def ex(st_, fg):
            return robot_vacuum(VX, VB, VS, "sleep", dirty=True, t=st["t"]) + fg
        return floor_shot(st, 3700, 700, 1.9, H_, extra=ex, hudv="2:46", shk=3)
    A(S(k_onfloor, "O44", "kipish"))

    def t_whisper(st):
        te, tdy = spk(st, "tosha", "tosha", E("half", "whisper", "angry", look=(1, 0)))
        if st["talk"]:
            te = dict(te, mouth="whisper")
        H_ = [("kipish", 3600, FY, E("wide", "o", "worried"), 0, FK), ("tosha", 3800, FY, te, 0, FK)]
        def ex(st_, fg):
            return robot_vacuum(VX, VB, VS, "sleep", dirty=True, t=st["t"]) + fg
        return floor_shot(st, 3800, 700, 1.9, H_, extra=ex, hudv="2:45")
    A(S(t_whisper, "O45", "tosha", music="sneak"))

    def sneak(st):
        t, d = st["t"], st["dur"]
        x = lerp(3700, 4560, t / d)
        rat = 1.6 < t < 2.4
        ke = E("wide", "line", "worried", sweat=True, look=(1, 0)) if not rat else E("wide", "o", "worried", sweat=True, look=(1, 0))
        H_ = [("kipish", x + (math.sin(t * 60) * 4 if rat else 0), FY, ke, hop(t, 1.5, 14), FK), ("tosha", x + 300, FY, E("half", "line", "angry", look=(-1, 0)), hop(t + 0.3, 1.5, 14), FK)]
        def ex(st_, fg):
            return robot_vacuum(VX, VB, VS, "sleep", dirty=True, t=t) + fg
        return floor_shot(st, x + 100, 620, 1.2, H_, extra=ex, hudv="2:40") + letterbox(1)
    A(S(sneak, dur=4.0, sfx=[(0, tiptoe(12, 0.33)), (1.6, rattle(0.8))], lb=1))

    def hic(st):
        t = st["t"]
        jumpk = -60 * math.exp(-max(0, t - 0.2) * 8) if t > 0.2 else 0
        mood = "sleep" if t < 0.8 else "angry"
        H_ = [("kipish", 4440, FY, E("wide", "o", "worried", sweat=True), jumpk, FK), ("tosha", 4640, FY, E("wide", "o", "worried", look=(-1, 0)), 0, FK)]
        def ex(st_, fg):
            return robot_vacuum(VX, VB, VS, mood, dirty=True, t=t) + fg
        out = floor_shot(st, 4400, 640, 1.3 + 0.4 * ease((t - 0.8) / 0.4), H_, extra=ex, hudv="2:38")
        if 0.2 < t < 0.6:
            out += title_text("ИК!", 760, 300, 120, "#FFFFFF", -10, 1, 12)
        return out + letterbox(1)
    A(S(hic, dur=1.9, sfx=[(0.2, hiccup()), (0.8, scratch()), (0.85, hum(1.0, 40, 150, 0.3)), (1.0, beep_angry())], music="none", lb=1))
    A(S(lambda st: k_scream(st, "kipish"), "O01", "kipish", lead=0.05, tail=0.15, lb=1, music="drama", sfx=[(0, hum(1.4, 140, 160, 0.2))]))
    A(S(t_run, "O02", "tosha", lead=0.05, tail=0.9, lb=1, sfx=[(0.6, hum(1.2, 160, 200, 0.25)), (0.7, hops(4, 0.15))]))

    def chase(st):
        t, d = st["t"], st["dur"]
        x = lerp(5030, 5000, 0) + t * 0
        hx = lerp(4900, 5550, t / d)
        vx = lerp(4400, 5150, t / d) + 30 * math.sin(t * 3)
        H_ = [("kipish", hx, FY, E("wide", "open", "worried", sweat=True), hop(t, 4, 40), FK), ("tosha", hx + 300, FY, E("open", "open", "angry"), hop(t + 0.1, 4, 40), FK)]
        def ex(st_, fg):
            return robot_vacuum(vx, FY - 50, VS, "angry", dirty=True, t=t) + fg
        return floor_shot(st, hx + 50, 640, 1.15, H_, extra=ex, hudv="2:30", shk=4) + speed_lines(t, 14, "#FFFFFF", 0.25, -1) + letterbox(1)
    A(S(chase, dur=3.6, music="chase", lb=1, sfx=[(0, hum(3.6, 150, 170, 0.25)), (0, hops(12, 0.3))]))

    def toasts(st):
        t = st["t"]
        hx = 5550 + t * 60
        te, tdy = spk(st, "tosha", "tosha", E("open", "open", "angry", look=(-1, 0)))
        H_ = [("kipish", hx, FY, E("wide", "o", "worried", look=(-1, 0)), 0, FK), ("tosha", hx + 300, FY, dict(te, _toast=60 if t % 0.5 < 0.25 else 0), tdy, FK)]
        fl = ""
        for i in range(4):
            tt = t - 0.3 - i * 0.35
            if 0 < tt < 0.6:
                fx_ = lerp(hx + 300, hx - 480, tt / 0.6)
                fy_ = FY - 220 - math.sin(tt / 0.6 * math.pi) * 200
                fl += f'<g transform="translate({fx_:.0f},{fy_:.0f}) rotate({tt*700:.0f}) scale(0.55)">' + \
                      f'<path d="M-40,60 L-40,-10 Q-40,-50 0,-50 Q40,-50 40,-10 L40,60 Z" fill="#D9944E" stroke="{OUT}" stroke-width="10"/><path d="M-26,60 L-26,-6 Q-26,-36 0,-36 Q26,-36 26,-6 L26,60 Z" fill="#F3D9A4"/></g>'
        def ex(st_, fg):
            return robot_vacuum(5000 + 40 * math.sin(t * 3), FY - 50, VS, "angry", dirty=True, t=t) + fg + fl
        return floor_shot(st, hx - 150, 640, 1.15, H_, extra=ex, hudv="2:24", shk=3) + letterbox(1)
    A(S(toasts, "O49", "tosha", tail=1.2, lb=1, sfx=[(0.3 + i * 0.35, pop(500 + i * 120)) for i in range(4)] + [(1.0, chomp(4))]))

    def whistle_spin(st):
        t = st["t"]
        steam = 3 if t < 1.6 else 0
        hx = 5610 + max(0, t - 1.4) * 200
        def ex(st_, fg):
            vx = 5000 - max(0, t - 1.0) * 600
            g = robot_vacuum(vx, FY - 50, VS, "angry", dirty=True, t=t * 3, look=math.sin(t * 9))
            if t > 0.4:
                g = f'<g transform="rotate({math.sin(t*10)*14:.1f} {vx} {FY-100})">{g}</g>'
            return g + fg
        H_ = [("kipish", hx, FY, E("closed", "whistle", "angry", _steam=steam) if t < 1.4 else E("wide", "smile", look=(1, 0)), hop(t, 3, 20) if t > 1.4 else 0, FK),
              ("tosha", hx + 300, FY, E("happy", "smile"), hop(t + 0.1, 3, 20) if t > 1.4 else 0, FK)]
        out = floor_shot(st, 5450, 620, 1.05, H_, extra=ex, hudv="2:18")
        if t < 1.4:
            out += title_text("ФЬЮ-Ю-Ю!", 1150, 260, 90, "#BFE0F3", -6, 1, 10)
        return out + letterbox(1)
    A(S(whistle_spin, dur=2.8, sfx=[(0, whistle(1.4) * 0.6), (0.5, beep_angry()), (1.2, hum(1.5, 170, 60, 0.2)), (1.5, hops(4, 0.3))], lb=1))

    HB = 5020   # спрятались за пяткой ботинка
    def hide_t(st):
        te, tdy = spk(st, "tosha", "tosha", E("open", "open", "worried", sweat=True, look=(-1, 0)))
        return floor_shot(st, HB + 150, 680, 1.8, [("kipish", HB, FY, E("wide", "o", "worried", sweat=True, look=(-1, 0)), 0, FK), ("tosha", HB + 300, FY, te, tdy, FK)], hudv="2:12")
    A(S(hide_t, "O51", "tosha", music="none", lead=0.4))

    def hide_k(st):
        ke, kdy = spk(st, "kipish", "kipish", E("open", "smile", "worried", sweat=True))
        drops = "".join(f'<path d="M{HB-60+i*60},{FY-280+((st["t"]*120+i*40)%60):.0f} q10,14 0,22 q-10,-8 0,-22 Z" fill="#9CCFF0" stroke="{OUT}" stroke-width="3"/>' for i in range(3))
        return floor_shot(st, HB + 50, 680, 2.0, [("kipish", HB, FY, ke, kdy, FK), ("tosha", HB + 300, FY, E("half", "line", "flat", look=(-1, 0)), 0, FK)],
                          extra=lambda s_, fg: fg + drops, hudv="2:10")
    A(S(hide_k, "O52", "kipish", tail=0.5))

    def pal_bad(st):
        t = st["t"]
        out = kitchen_scene(st, "palych", "night", dict(kipish=None, tosha=None, puzya=None, kapa=E("wide", "lopen", "worried", look=(1, 0))), (PAL_FACE[0] - 60, 400, 1.4),
                            fridge=1.0, pal_ex=E("open", "frown", "worried", look=(0, 1)), pack=PK, clock="03:50", hudv="2:10")
        # магнит-записка крупно
        q = ease((t - 0.8) / 0.4)
        if t > 0.8:
            out += f'<g opacity="{q:.2f}" transform="translate(1500,330) rotate(5)"><rect x="-150" y="-110" width="300" height="200" fill="#FFF3A0" stroke="{OUT}" stroke-width="8"/>' + \
                   f'<text x="0" y="-30" font-family="{SUBFONT}" font-weight="800" font-size="40" text-anchor="middle" fill="#2B2B2B">МУСОР —</text>' + \
                   f'<text x="0" y="50" font-family="{SUBFONT}" font-weight="800" font-size="72" text-anchor="middle" fill="#E04A3A">в 6:00</text></g>'
        return out
    A(S(pal_bad, "O53", "palych", music="drama", tail=0.3))

    def hud_drop(st):
        t = st["t"]
        out = f'<rect width="{W}" height="{H}" fill="#070A1E"/>' + light_rays(960, 540, t, 16, 60, 1300, "#5A1A1A", 0.4)
        v = "2:10" if t < 0.7 else "1:10"
        q = ease((t - 0.7) / 0.3)
        k = 1.0 if t < 0.7 else 1.4 - 0.4 * q
        c = "#FFFFFF" if t < 0.7 else "#FF4A3D"
        out += truck_icon(960, 330, 3.0)
        out += title_text("ДО МУСОРОВОЗА", 960, 450, 54, "#B9C2E0", 0, 1, 0, 1, 700)
        out += title_text(v, 960, 690, 260, c, 0, k, 16)
        if t > 0.7:
            out += title_text("−1 ЧАС!", 1480, 830, 90, "#FF4A3D", -8, 1, 12, q)
        return shake(out, 12 if 0.7 < t < 1.1 else 0, t)
    A(S(hud_drop, dur=2.2, sfx=[(0.7, boom(0.9)), (0.72, scratch())]))

    def run_on(st):
        t = st["t"]
        te, tdy = spk(st, "tosha", "tosha", E("open", "open", "angry", look=(1, 0)))
        go = max(0, t - 0.6)
        H_ = [("kipish", HB + go * 500, FY, E("open", "o", "angry"), hop(go, 4, 30) if go else 0, FK), ("tosha", HB + 300 + go * 500, FY, te, tdy + (hop(go, 4, 30) if go else 0), FK)]
        return floor_shot(st, HB + 150 + go * 450, 640, 1.5, H_, hudv="1:10") + speed_lines(t, 10, "#FFFFFF", 0.2 * (go > 0), -1)
    A(S(run_on, "O54", "tosha", tail=0.9, music="epic", sfx=[(0.6, hops(4, 0.18)), (0.6, whoosh(0.5))], fout=0.25))

    # ---------- ГЛАВА 7. ВЕДРО
    A(chapter(7, "ВЕДРО", "1:02", music="adventure"))
    BX = BIN_X
    TP_X, KP_X = BX, BX - 260     # Тоша — на педали, Кипиш рядом

    def bin_tilt(st):
        ke, kdy = spk(st, "kipish", "kipish", E("wide", "o", "arch", look=(0, -1)))
        fy = lerp(700, 300, ease(st["p"]))
        return floor_shot(st, BX - 300, fy, 1.0, [("kipish", KP_X - 120, FY, ke, kdy, FK), ("tosha", KP_X + 80, FY, E("open", "o", "arch", look=(0, -1)), 0, FK)], hudv="1:02")
    A(S(bin_tilt, "O55", "kipish", lead=0.5, fin=0.2))

    def on_pedal(st):
        t = st["t"]
        te, tdy = spk(st, "tosha", "tosha", E("open", "smile", "angry", look=(-1, 0)))
        jump_q = min(1, t / 0.5)
        tx = lerp(KP_X + 80, TP_X, ease(jump_q))
        ty = FY + 10 - math.sin(math.pi * jump_q) * 160
        lid = ease((t - 0.45) / 0.3)
        return floor_shot(st, BX - 250, 520, 1.0, [("kipish", KP_X - 120, FY, E("wide", "o", "arch", look=(1, 0)), 0, FK), ("tosha", tx, ty, te, tdy if t > 0.5 else 0, FK)],
                          bin_lid=lid, hudv="0:58")
    A(S(on_pedal, "O57", "tosha", sfx=[(0.45, thud(0.5)), (0.5, tone_sweep(300, 500, 0.4, 0.12))], lead=0.6))

    def launch(st):
        t, d = st["t"], st["dur"]
        q = min(1, max(0, (t - 0.5) / 1.4))
        sx, sy = KP_X - 120, FY
        if t < 0.5:   # запрыгивает на Тошу
            x, y = lerp(sx, TP_X, ease(t / 0.5)), FY - 180 * math.sin(math.pi * t / 0.5) - 120 * ease(t / 0.5)
        else:
            x = lerp(TP_X, BX - 40, q)
            y = lerp(FY - 120, 160, q) - math.sin(math.pi * q) * 520
        ke, kdy = spk(st, "kipish", "kipish", E("wide", "open", "worried", sweat=True))
        ke = dict(ke, _rot=(t * 400 if t > 0.5 else 0))
        clipped = t > 0.5 and q > 0.6
        def ex(st_, fg):
            kg = hero("kipish", x, y, ke, 0, k=FK)
            if clipped:
                kg = f'<g clip-path="url(#aboveBin)">{kg}</g>'
            return fg + kg
        te = dict(E("open", "open", "angry", look=(0, -1)), _toast=70 if 0.45 < t < 0.8 else 0)
        return floor_shot(st, BX - 150, lerp(600, 380, q), 1.0, [("tosha", TP_X, FY + 10, te, 0, FK)], extra=ex, bin_lid=1.0, hudv="0:55")
    A(S(launch, "O58", "kipish", lead=0.3, tail=0.8, sfx=[(0.45, boing(0.8)), (1.9, plop())]))

    BI = dict()
    def binside(st, who, pe, ke, kx=560, extra=None, red=0.0, z=1.0, fx=960, fy=540, hug=0.0):
        t = st["t"]
        pe = blink(st, pe, 3.4, 0.4)
        ke = blink(st, ke, 3.1, 1.2)
        pdy = kdy = 0
        if who == "puzya":
            pe, pdy = talkm(st, pe, "open"), bob(st, 10)
        if who == "kipish":
            ke, kdy = talkm(st, ke, "open"), bob(st, 10)
        w = bin_inside_bg(t, red)
        w += kipish(kx + hug * 170, 860, ke, kdy, s=0.95) + puzya(980, 880, pe, pdy, s=0.75, bald=True)
        if extra:
            w += extra(st)
        return cam(w, fx, fy, z)

    def bin_land(st):
        t = st["t"]
        y = lerp(-300, 860, min(1, (t / 0.5) ** 2)) if t < 0.5 else 860
        ke = E("wide", "open", "worried") if t < 0.5 else (talkm(st, E("open", "smile", "arch", look=(1, 0)), "open"))
        pe = E("wide", "o", "arch", tear=0.6, look=(-1, 0))
        w = bin_inside_bg(t) + kipish(560, y, ke, bob(st, 10) if t > 0.5 else 0, s=0.95) + puzya(980, 880, pe, 0, s=0.75, bald=True)
        return cam(w, 760, 600, 1.15) + hud("0:50", t)
    A(S(bin_land, "O59", "kipish", lead=0.6, music="night", sfx=[(0.5, plop()), (0.55, rustle(0.6))]))
    A(S(lambda st: binside(st, "puzya", E("open", "frown", "worried", tear=0.8, look=(-1, 0)), E("open", "smile", "arch", look=(1, 0)), z=1.6, fx=900, fy=640) + hud("0:48", st["t"]), "O60", "puzya", music="sad"))
    A(S(lambda st: binside(st, "kipish", E("open", "frown", "worried", tear=0.8, look=(-1, 0)), E("open", "smile", "angry", look=(1, 0)), z=1.6, fx=660, fy=640) + hud("0:46", st["t"]), "O61", "kipish"))
    A(S(lambda st: binside(st, "puzya", E("closed", "frown", "worried", tear=1), E("open", "o", "worried", look=(1, 0)), z=2.0, fx=960, fy=650) + hud("0:44", st["t"]), "O62", "puzya", lead=0.4, tail=0.7))
    A(S(lambda st: binside(st, "kipish", E("open", "frown", "worried", tear=1, look=(-1, 0)), E("open", "frown", "worried", look=(1, 0)), z=1.6, fx=700, fy=640) + hud("0:41", st["t"]), "O63", "kipish", tail=0.5))

    def t_outside(line, e, extra_k=None):
        def b(st):
            te, tdy = spk(st, "tosha", "tosha", e)
            return floor_shot(st, TP_X - 100, FY - 280, 1.6, [("tosha", TP_X, FY + 10, te, tdy, FK)], bin_lid=1.0, hudv=extra_k)
        return b
    A(S(t_outside("O64", E("open", "open", "worried", look=(0, -1)), "0:38"), "O64", "tosha"))
    A(S(lambda st: binside(st, "kipish", E("open", "o", "worried", tear=0.8, look=(-1, 0)), E("wide", "open", "worried", look=(1, 0)), z=1.6, fx=700, fy=640) + hud("0:35", st["t"]), "O65", "kipish"))

    def t_key(st):
        t = st["t"]
        te, tdy = spk(st, "tosha", "tosha", E("open", "smile", "worried", look=(0, -1)))
        def ex(st_, fg):
            return light_rays(TP_X, FY - 200, t * 0.5, 14, 60, 700, "#DCE8FF", 0.15) + fg
        return floor_shot(st, TP_X, FY - 140, 2.3 - 0.2 * ease(st["p"]), [("tosha", TP_X, FY + 10, te, tdy, FK)], bin_lid=1.0, extra=ex, hudv="0:32") + letterbox(1)
    A(S(t_key, "O66", "tosha", music="warm", lead=0.4, tail=1.0, lb=1, sfx=[(0.0, magic_choir(3.0) * 0.6)]))
    A(S(lambda st: binside(st, "puzya", E("open", "smile", "worried", tear=1, look=(-1, 0)), E("open", "smile", look=(1, 0)), z=2.1, fx=960, fy=650) + hud("0:30", st["t"]), "O67", "puzya", lead=0.4, tail=0.5))
    A(S(lambda st: binside(st, "kipish", E("happy", "smile", "worried", tear=1), E("open", "smile", look=(1, 0)), z=1.6, fx=720, fy=640) + hud("0:29", st["t"]), "O68", "kipish", tail=0.6))

    def hug_shot(st):
        t = st["t"]
        hq = ease(t / 0.8)
        hearts = float_hearts(860, 520, t, 4, 220, 3)
        return binside(st, None, E("happy", "smile", tear=0.6), E("happy", "smile"), hug=hq, extra=lambda s_: hearts + light_rays(960, 700, t, 14, 80, 800, "#FFE7A3", 0.12), z=1.3, fx=900, fy=600) + hud("0:28", t)
    A(S(hug_shot, dur=3.0, sfx=[(0.3, sparkle_snd()), (0.8, chime())]))

    def guests(st):
        t = st["t"]
        red = 0.1 + 0.08 * math.sin(t * 14)
        return binside(st, None, E("wide", "o", "worried", look=(0, -1)), E("wide", "o", "worried", look=(0, -1)), hug=1.0, red=red, z=1.3, fx=900, fy=600)
    def t_guests(st):
        t = st["t"]
        te, tdy = spk(st, "tosha", "tosha", E("wide", "open", "worried", sweat=True, look=(-1, 0)))
        vx = lerp(BX - 1300, BX - 520, ease(t / 1.2))
        def ex(st_, fg):
            return robot_vacuum(vx, FY - 30, VS, "angry", dirty=True, t=t) + fg
        return floor_shot(st, BX - 350, 560, 1.0, [("tosha", TP_X, FY + 10, te, tdy, FK)], bin_lid=1.0, extra=ex, red=0.12, hudv="0:25")
    A(S(t_guests, "O69", "tosha", music="drama", sfx=[(0.0, hum(2.0, 100, 160, 0.3)), (0.8, beep_angry())]))

    # «из ведра выглядывают» + Гудзилла внизу
    VX2 = BX - 520
    def peek(st, who, ke, pe, mood="angry", dirty=True, z=1.0, fx=None, fy=380, extra=None, hudv="0:22"):
        t = st["t"]
        ke, kdy = spk(st, who, "kipish", ke)
        pe, pdy = spk(st, who, "puzya", pe)
        def ex(st_, fg):
            g = robot_vacuum(VX2 + 20 * math.sin(t * 2), FY - 30, VS, mood, dirty=dirty, t=t) + fg
            g += f'<g clip-path="url(#aboveBin)">' + hero("kipish", BX - 110, 190, ke, kdy, k=FK) + hero("puzya", BX + 110, 190, pe, pdy, k=FK) + '</g>'
            if extra:
                g += extra(st_)
            return g
        return floor_shot(st, fx or BX - 300, fy, z, [("tosha", TP_X, FY + 10, E("wide", "o", "worried", sweat=True, look=(-1, 0)), 0, FK)], bin_lid=1.0, extra=ex, red=0.1 if mood == "angry" else 0, hudv=hudv)
    A(S(lambda st: peek(st, "kipish", E("wide", "open", "worried", sweat=True, look=(-1, 1)), E("wide", "o", "worried", look=(-1, 1))), "O70", "kipish", lead=0.1))

    def dust_look(st):
        t = st["t"]
        z = lerp(1.0, 1.0, 0)
        out = peek(st, "puzya", E("wide", "o", "worried", look=(-1, 1)), E("open", "o", "arch", look=(-1, 1)), z=1.0, hudv="0:20")
        if t > 1.2:   # врезка: глаз в пыли крупно
            q = ease((t - 1.2) / 0.3)
            out += f'<defs><clipPath id="ic"><circle cx="1500" cy="330" r="222"/></clipPath></defs>'
            out += f'<g opacity="{q:.2f}"><circle cx="1500" cy="330" r="232" fill="#11142A" stroke="#fff" stroke-width="10"/><g clip-path="url(#ic)"><g transform="translate(1500,330) scale(2.6) translate({-VX2},{-(FY-30-62)})">' + \
                   robot_vacuum(VX2, FY - 30, VS, "angry", dirty=True, t=t, glow=False) + '</g></g></g>'
        return out
    A(S(dust_look, "O71", "puzya", music="none", tail=0.4))

    def brave_jump(st):
        t, d = st["t"], st["dur"]
        q = min(1, t / 1.1)
        px = lerp(BX + 110, VX2 + 120, q)
        py = lerp(190, FY - 130, q) - math.sin(math.pi * q) * 300
        scrub = t > 1.1
        clean = t > 2.3
        mood = "happy" if clean else "angry"
        def ex(st_, fg):
            g = robot_vacuum(VX2, FY - 30, VS, mood, dirty=not clean, t=t) + fg
            g += f'<g clip-path="url(#aboveBin)">' + hero("kipish", BX - 110, 190, E("wide", "o", "worried", look=(-1, 1)), 0, k=FK) + '</g>'
            ox = math.sin(t * 30) * 30 if scrub and not clean else 0
            g += hero("puzya", px + ox, py, E("open", "open", "angry") if not clean else E("happy", "smile"), 0, k=FK)
            if scrub:
                for i in range(7):
                    a = t * 3 + i
                    g += f'<circle cx="{VX2 + math.cos(a*1.7)*70:.0f}" cy="{FY-110 + math.sin(a*2.1)*40 - ((t*80+i*20)%80):.0f}" r="{12 + i%3*6}" fill="#fff" stroke="#7FB2DB" stroke-width="5" opacity="{0.9 if not clean else 0.5}"/>'
            if clean:
                g += sparkle(VX2 - 90, FY - 220, 26) + sparkle(VX2 + 100, FY - 250, 20)
            return g
        z = 1.0 + 0.7 * ease((t - 1.0) / 0.5)
        return floor_shot(st, lerp(BX - 300, VX2 + 40, ease((t - 0.8) / 0.6)), lerp(380, FY - 160, ease((t - 0.8) / 0.6)), z,
                          [("tosha", TP_X, FY + 10, E("wide", "o", "worried", look=(-1, 0)), 0, FK)], bin_lid=1.0, extra=ex, red=0 if clean else 0.08, hudv="0:18") + letterbox(1)
    A(S(brave_jump, dur=3.4, music="epic", lb=1, sfx=[(0.0, whoosh(0.8)), (1.1, plop()), (1.2, squeak(6, 0.18)), (2.3, sparkle_snd()), (2.35, beeps_happy())]))

    def happy_vac(st, who, pe, ke=None, extra=None, z=1.6):
        t = st["t"]
        pe, pdy = spk(st, who, "puzya", pe)
        def ex(st_, fg):
            g = robot_vacuum(VX2, FY - 30 + hop(t, 1.2, 8), VS, "happy", dirty=False, t=t) + fg
            g += hero("puzya", VX2 + 150, FY - 110 + pdy, pe, 0, k=FK)
            g += float_hearts(VX2 - 60, FY - 250, t, 3, 140, 2)
            if ke is not None:
                ke2, kdy = spk(st, who, "kipish", ke)
                g += f'<g clip-path="url(#aboveBin)">' + hero("kipish", BX - 110, 190, ke2, kdy, k=FK) + '</g>'
            return g
        return floor_shot(st, VX2 + 60, FY - 200, z, [("tosha", TP_X, FY + 10, E("open", "o", "arch", look=(-1, 0)), 0, FK)], bin_lid=1.0, extra=ex, hudv="0:15")
    A(S(lambda st: happy_vac(st, "puzya", E("open", "smile", look=(-1, 0))), "O72", "puzya", music="warm"))

    def purr(st):
        return happy_vac(st, None, E("happy", "smile"), E("wide", "o", "arch", look=(-1, 1)), z=1.0)
    A(S(purr, dur=1.8, sfx=[(0.1, beeps_happy()), (0.9, beeps_happy())], music="play"))
    A(S(lambda st: happy_vac(st, "kipish", E("happy", "smile"), E("wide", "o", "arch", look=(-1, 1)), z=1.0), "O73", "kipish"))
    A(S(lambda st: happy_vac(st, "puzya", E("wink", "smile")), "O74", "puzya", tail=0.6))
    A(KL("O75", "palych", ex=dict(kipish=None, tosha=None, puzya=None, kapa=E("wide", "lopen", "worried", look=(1, 0))), focus=(1380, 430, 1.1), fridge=1.0,
         pal_ex=E("wide", "open", "worried", look=(-1, 0)), pack=PK, clock="05:59", hudv="0:10", mode="pre", truck=lambda st: 0.1 + 0.1 * st["p"],
         music="drama", sfx=[(0.0, truck(3.0, 0.25))], red=lambda st: 0.08 if int(st["t"] * 4) % 2 == 0 else 0))

    # ---------- ГЛАВА 8. ДОМОЙ
    A(chapter(8, "ДОМОЙ", "0:08", dur=1.8, music="triumph"))

    def ride(st, who=None, d_fixed=None):
        t, d = st["t"], st["dur"]
        x = lerp(5200, 1400, t / d)
        def ex(st_, fg):
            g = robot_vacuum(x, FY - 20, VS, "happy", t=t * 2)
            top = FY - 20 - 100
            for (h, ox, oy) in (("kipish", -120, -10), ("tosha", 110, 18), ("puzya", 95, 18 - 300)):
                e = dict(kipish=E("happy", "open", _steam=2), tosha=E("open", "smile", "angry", _shine=True), puzya=E("happy", "smile"))[h]
                e, dy = spk(st, who, h, e)
                g += hero(h, x + ox, top + oy, e, dy + hop(t + PH[h], 2, 8), k=FK, shadow=(h != "puzya"))
            if who is None:
                for i in range(3):
                    tt = (t * 1.3 + i * 0.33) % 1
                    g += sparkle(x + 300 + i * 80, FY - 300 - tt * 250, 20 * (1 - tt) + 4)
            return g + fg
        return floor_shot(st, x + 60, 640, 1.05, [], extra=ex, hudv="0:06") + speed_lines(t, 16, "#FFF3C4", 0.35, 1) + letterbox(1)
    A(S(lambda st: ride(st, "tosha"), "O76", "tosha", lb=1, sfx=[(0, hum(2.5, 120, 180, 0.2))]))
    A(S(ride, dur=4.2, lb=1, sfx=[(0, hum(4.2, 180, 180, 0.15)), (0.8, pop(900)), (1.6, pop(1100)), (2.4, pop(1300)), (1.0, whistle(1.0) * 0.4)]))
    A(S(lambda st: ride(st, "kipish"), "O77", "kipish", lb=1, tail=0.6, fout=0.3, sfx=[(0.3, whistle(1.2) * 0.4)]))

    allb = dict(kipish=E("open", "open", "worried", sweat=True), tosha=E("open", "smile", sweat=True), puzya=E("happy", "smile"), kapa=E("happy", "lsmile"))
    A(KS(3.2, mode="pre", ex=allb, focus=lambda st: (900, 520, 1.0), clock="06:00", fridge=1.0, pal_ex=E("open", "smile", "arch"), pack=PK,
         truck=lambda st: 0.2 + 0.8 * st["p"], hudv=lambda st: "0:00", sfx=[(0, truck(3.2, 0.3)), (2.6, ding())], fin=0.3, music="none"))
    A(KL("O78", "kapa", mode="pre", ex=dict(allb, kapa=E("happy", "lopen")), focus=lambda st: (900, 520, 1.0), clock="06:01", pal_ex=E("happy", "smile"), pack=PK,
         offs={h: (lambda st, h=h: (0, -abs(math.sin(st["t"] * 8 + PH[h])) * 24)) for h in HEROES}, extra_scr=lambda st: confetti(st["t"]),
         music="triumph", sfx=[(0.1, sparkle_snd()), (0.2, pop(800)), (0.4, pop(1000))], tail=0.8, fout=0.4))

    # ---------- ФИНАЛ. РАССВЕТ
    DA = dict(mode="dawn", clock="07:30")
    BABY_X = (855, 950, 1045)
    BCOL = (("#F06292", "#FFE082"), ("#4FC3F7", "#FFE082"), ("#81C784", "#FFE082"))
    fin_ex = dict(kipish=E("closed", "smile"), tosha=E("closed", "smile"), puzya=E("open", "smile"), kapa=E("closed", "lsmile"))
    OFF_KAPA = dict(kapa=(80, 0), puzya=(-80, 0))

    def babies(st, ex_list, dys=(0, 0, 0), talking=False, out=1.0):
        g = ""
        for i, x in enumerate(BABY_X):
            e = ex_list[i] if isinstance(ex_list, (list, tuple)) else ex_list
            e = blink(st, e, 2.6, i * 0.7)
            dy = dys[i]
            if talking:
                e = talkm(st, e, "open")
                dy += -abs(math.sin(st["t"] * 12 + i)) * 12 if st["speaking"] else 0
            g += baby_sponge(x, CYW, e, BCOL[i][0], BCOL[i][1], dy + (1 - out) * 120, s=0.55)
        return g

    def pack_open(st):
        t = st["t"]
        op = ease((t - 1.0) / 0.4)
        wig = math.sin(t * 30) * 4 if t < 1.0 else 0
        g = sponge_pack(950, CYW + 4, 0.26, opened=op, wiggle=wig)
        return g
    A(KS(3.4, ex=fin_ex, focus=lambda st: (800, 520, 1.0 + 0.05 * st["p"]), offs=OFF_KAPA, pack=(950, CYW + 4, 0.26), music="dawn", fin=0.6, sfx=[(0.5, magic_choir(2.5) * 0.4)], **DA))

    def babies_pop(st):
        t = st["t"]
        out = [ease((t - 0.3 - i * 0.25) / 0.25) for i in range(3)]
        g = sponge_pack(950, CYW + 4, 0.26, opened=1.0)
        for i, x in enumerate(BABY_X):
            g += baby_sponge(x, CYW, blink(st, E("wide", "o"), 2.6, i), BCOL[i][0], BCOL[i][1], -math.sin(math.pi * out[i]) * 60, s=0.55 * max(0.01, out[i]))
        return g
    pex = dict(fin_ex, kipish=E("open", "o", look=(1, 0)), tosha=E("open", "o", look=(1, 0)), puzya=E("wide", "o", "arch", look=(1, 0)), kapa=E("open", "lsmile", look=(-1, 0)))
    A(KS(1.6, ex=pex, focus=(1000, 620, 1.7), offs=OFF_KAPA, extra_fg=pack_open, sfx=[(0.1, rustle(0.8))], **DA))
    A(KS(1.6, ex=pex, focus=(1000, 620, 1.9), offs=OFF_KAPA, extra_fg=babies_pop, sfx=[(0.3, pop(1000)), (0.55, pop(1200)), (0.8, pop(1400))], **DA))

    def bab_line(line, who, ex_b, p_e, focus=(990, 620, 1.9), talking=False, dys=None, extra=None, **kw):
        def fg(st):
            d = dys(st) if dys else (0, 0, 0)
            g = babies(st, ex_b, d, talking)
            if extra:
                g += extra(st)
            return g
        return KL(line, who, ex=dict(pex, puzya=p_e), focus=focus, offs=OFF_KAPA, extra_fg=fg, **dict(DA, **kw))
    A(bab_line("O79", "baby", E("open", "smile", look=(-1, 0)), E("wide", "o", "arch", look=(1, 0)), talking=True))
    A(bab_line("O80", "puzya", E("open", "o", look=(-1, 0)), E("happy", "smile", tear=0.6), tail=0.8, sfx=[(0.2, magic_choir(2.0) * 0.4)]))
    A(bab_line("O81", "baby", E("happy", "open"), E("happy", "smile", tear=0.6), talking=True, dys=lambda st: tuple(-abs(math.sin(st["t"] * 9 + i)) * 40 for i in range(3)),
               extra=lambda st: float_hearts(950, CYW - 160, st["t"], 4, 200, 6), sfx=[(0.2, sparkle_snd())]))
    A(bab_line("O82", "puzya", E("open", "smile", look=(-1, 0)), E("open", "smile", "smug", look=(1, 0)), focus=(930, 600, 1.6)))
    A(bab_line("O83", "baby", E("open", "smile", "worried"), E("happy", "smile"), talking=True, focus=(930, 600, 1.6), tail=0.3))
    laughs = {h: (lambda st, h=h: (0, -abs(math.sin(st["t"] * 12 + PH[h])) * 16)) for h in HEROES}
    lex = dict(kipish=E("happy", "open"), tosha=E("happy", "open"), puzya=E("happy", "open"), kapa=E("happy", "lopen"))
    A(KS(2.4, ex=lex, focus=(860, 540, 1.05), offs=dict(laughs, puzya=lambda st: (-80, -abs(math.sin(st["t"] * 12 + 2)) * 16), kapa=lambda st: (80, -abs(math.sin(st["t"] * 12)) * 16)),
         extra_fg=lambda st: babies(st, E("happy", "open"), tuple(-abs(math.sin(st["t"] * 12 + i)) * 20 for i in range(3))) + float_hearts(700, CYW - 300, st["t"], 4, 600, 1),
         sfx=[(0.1, pop(700)), (0.4, pop(900)), (0.7, pop(800)), (1.0, pop(1000))], music="play", **DA))
    fb = lambda st: babies(st, E("open", "smile"))
    A(KL("O84", "tosha", ex=dict(fin_ex, tosha=E("half", "smile", "worried", look=(1, 0)), kipish=E("open", "line", look=(1, 0)), puzya=E("open", "smile", look=(1, 0)), kapa=E("open", "lsmile", look=(1, 0))),
         focus=(1050, 520, 1.15), offs=OFF_KAPA, extra_fg=fb, pal_ex=E("half", "line", "flat", look=(-1, 0)), **DA))

    def bread_give(st):
        t = st["t"]
        g = fb(st)
        if t > 1.0:
            q = ease((t - 1.0) / 0.8)
            bx, by = lerp(1640, 600, q), lerp(700, CYW - 330, q) - math.sin(math.pi * q) * 200
            g += light_rays(bx, by, t, 12, 40, 260, "#FFE7A3", 0.4) + bread_crust(bx, by, 0.8)
        return g
    A(KL("O85", "palych", ex=dict(fin_ex, tosha=E("wide", "o", "arch", look=(1, 0)), kipish=E("wide", "o", "arch", look=(1, 0)), puzya=E("wide", "o", "arch", look=(1, 0)), kapa=E("heart", "lsmile")),
         focus=(1100, 520, 1.1), offs=OFF_KAPA, extra_fg=bread_give, pal_ex=E("half", "smile", "arch", look=(-1, 0)), fridge=lambda st: 1.0 if st["t"] > 0.8 else 0, lead=0.3, tail=1.4,
         sfx=[(0.9, click(0.5)), (1.0, magic_choir(1.8) * 0.8)], **DA))

    def fall_all(st):
        t = st["t"]
        return {h: (lambda st, h=h: dict(E("wide", "open" if h == "kipish" else "o", "arch"), _rot=-80 * ease((st["t"] - 1.0) / 0.3) if h != "kipish" else 0)) for h in HEROES}
    def k_shock(st):
        t = st["t"]
        rot = -80 * ease((t - 0.9) / 0.3)
        ex = {h: dict(E("wide", "o", "arch", look=(1, 0)), _rot=rot) for h in ("tosha", "puzya", "kapa")}
        ex["kipish"] = talkm(st, E("wide", "open", "arch", look=(1, 0), _steam=3), "open")
        w = kitchen_scene(st, None, "dawn", ex, (700, 540, 1.15), clock="07:31", offs=OFF_KAPA, pal_ex=E("half", "smile", "arch"),
                          extra_fg=lambda s_: babies(s_, dict(E("wide", "o"), )) + bread_crust(600, CYW - 330, 0.8), shk=6)
        if st["talk"] or t > 0.2:
            w += title_text("ОН ДАЛ ХЛЕБ?!", 960, 220, 140, "#FFD43B", -6, 1 + 0.04 * math.sin(t * 10), 14)
        return w
    A(S(k_shock, "O86", "kipish", lead=0.1, tail=1.2, sfx=[(0, scratch()), (0.9, thud(0.6)), (1.0, thud(0.5))], music="none"))

    def end_card(st):
        t = st["t"]
        ex = dict(kipish=E("happy", "smile"), tosha=E("wink", "smile", "smug"), puzya=E("happy", "smile"), kapa=E("open", "lsmile", "arch"))
        g = kitchen_bg("dawn", t + 6, "07:35")
        for h in HEROES:
            g += hero(h, POS[h] + (80 if h == "kapa" else (-80 if h == "puzya" else 0)), CYW, ex[h], hop(t + PH[h], 0.8, 8))
        g += babies(st, E("happy", "smile"), tuple(hop(t + i, 1.2, 10) for i in range(3)))
        g += pal(E("half", "smile", "arch")) + night_light("dawn")
        out = cam(g, 860, 540, 1.0, KW) + f'<rect width="{W}" height="{H}" fill="#000" opacity="0.35"/>'
        q = ease(t / 0.5)
        out += title_text("КОНЕЦ", 960, 330, 150, "url(#titleG)", -3, 1.2 - 0.2 * q, 16, q)
        out += f'<g opacity="{ease((t-0.6)/0.4):.2f}">' + subtitle("Кто самый смелый в банде?".split(), {2: COL["kipish"], 3: COL["kipish"]}, "", 430, 56, extra="Пишите в комментариях ↓", maxw=1300) + '</g>'
        return out
    A(S(end_card, dur=6.0, music="triumph", sfx=[(0.0, sparkle_snd())], fout=0.8))
    return shots


# ================================================================ движок 16:9
def assign_transitions(shots):
    """переходы: затемнение→диафрагма (ирис), смена места → растворение или вжух, внутри сцены — склейка/проезд камеры"""
    mus = None
    for i, sh in enumerate(shots):
        if sh.music is not None:
            mus = sh.music
        if i == 0 or sh.tr:
            continue
        pr = shots[i - 1]
        if pr.fout and sh.fin:
            pr.fout, sh.fin = 0.0, 0.0
            sh.tr = ("iris", 0.7)
        elif sh.glide:
            continue
        elif pr.fout or sh.fin:
            continue
        elif sh.scene != pr.scene:
            sh.tr = ("whip", 0.32) if mus in ("chase", "epic") else ("dissolve", 0.4)


def transition(kind, a, b, q, uid):
    q = max(0.0, min(1.0, q))
    e = ease(q)
    if kind == "dissolve":
        return b + f'<g opacity="{1 - e:.3f}">{a}</g>'
    if kind == "iris":
        r = 8 + e * 1150
        ring = f'<circle cx="960" cy="540" r="{r:.0f}" fill="none" stroke="#FFE7A3" stroke-width="{10 * (1 - e):.1f}" opacity="{0.9 * (1 - e):.2f}"/>'
        return (a + f'<rect width="{W}" height="{H}" fill="#000" opacity="{0.55 * (1 - e):.2f}"/>'
                + f'<defs><clipPath id="iris{uid}"><circle cx="960" cy="540" r="{r:.0f}"/></clipPath></defs>'
                + f'<g clip-path="url(#iris{uid})">{b}</g>' + ring)
    if kind == "whip":
        dx = e * W
        lines = "".join(f'<rect x="{(j * 397) % W}" y="{(j * 131) % H}" width="{300 + (j * 53) % 400}" height="{4 + j % 5}" fill="#FFFFFF" opacity="{0.35 * math.sin(math.pi * q):.2f}"/>' for j in range(26))
        return (f'<g transform="translate({-dx:.1f},0)">{a}</g><g transform="translate({W - dx:.1f},0)">{b}</g>' + lines)
    return b


def build(name, shots, preview=None, only=None, scale=1.0):
    outdir = f"{WORK}/render/{name}"
    if os.path.exists(outdir):
        shutil.rmtree(outdir)
    os.makedirs(outdir + "/png")
    if only:
        shots = shots[only[0]:only[1]]
    total = sum(s.dur for s in shots)
    print("shots", len(shots), "total %.1f s" % total, flush=True)
    audio = np.zeros(int(SR * (total + 1)), np.float32)
    voice = np.zeros_like(audio)
    sections, cur, cur_t, tt = [], None, 0.0, 0.0
    for sh in shots:
        if sh.music is not None and sh.music != cur:
            if cur:
                sections.append((cur_t, tt, cur))
            cur, cur_t = sh.music, tt
        tt += sh.dur
    if cur:
        sections.append((cur_t, total, cur))
    order, uniq = [], {}
    head = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">' + DEFS
    assign_transitions(shots)
    import mir169
    prev_body = None
    t0 = 0.0
    for si, sh in enumerate(shots):
        if sh.line:
            st_ = int((t0 + sh.lead) * SR)
            audio[st_: st_ + len(sh.a)] += sh.a
            voice[st_: st_ + len(sh.a)] += sh.a
        for (off, clip) in sh.sfx:
            st_ = int((t0 + off) * SR)
            if st_ < len(audio):
                audio[st_: st_ + len(clip)] += clip[: max(0, len(audio) - st_)]
        nf = int(round(sh.dur * FPS))
        if sh.line:
            ws, wt = word_times(sh.text, sh.lead, sh.speech)
        frames_here = range(nf) if not preview else [nf // 2]
        for f in frames_here:
            t = f / FPS
            talk = False
            if sh.line:
                k = int((t - sh.lead) * FPS)
                if 0 <= k < len(sh.rms):
                    talk = sh.rms[k] > 0.18 and (k // 3) % 2 == 0 or sh.rms[k] > 0.6
            st = dict(t=t, p=t / sh.dur, talk=talk, speaking=bool(sh.line) and sh.lead <= t <= sh.lead + sh.speech, dur=sh.dur, T=t0 + t)
            mir169.TIME = t0 + t
            body = sh.build(st)
            if sh.tr and prev_body is not None and t < sh.tr[1]:
                body = transition(sh.tr[0], prev_body, body, t / sh.tr[1], si)
            ov = vignette(0.8)
            if sh.line and sh.sub:
                hi = 0
                for i, w0 in enumerate(wt):
                    if t >= w0:
                        hi = i
                if t >= sh.lead + sh.speech:
                    hi = len(ws) - 1
                ov += subtitle(ws, hi, COL[sh.who], 880 if not sh.lb else 870, 48, maxw=1400)
            if sh.fin and t < sh.fin:
                ov += fade(1 - t / sh.fin)
            if sh.fout and t > sh.dur - sh.fout:
                ov += fade((t - (sh.dur - sh.fout)) / sh.fout)
            svg = head + body + ov + '</svg>'
            h = hashlib.md5(svg.encode()).hexdigest()
            if h not in uniq:
                uniq[h] = len(uniq)
                open(f"{outdir}/png/u{uniq[h]:05d}.svg", "w").write(svg)
            order.append(uniq[h])
        tl = (nf - 1) / FPS
        mir169.TIME = t0 + tl
        prev_body = sh.build(dict(t=tl, p=tl / sh.dur, talk=False, speaking=False, dur=sh.dur, T=t0 + tl))
        t0 += sh.dur
        if si % 10 == 0:
            print("shot", si, "frames", len(order), "unique", len(uniq), flush=True)
    print(name, "frames", len(order), "unique", len(uniq), flush=True)
    rw, rh = int(W * scale), int(H * scale)
    subprocess.run(f"ls {outdir}/png/*.svg | xargs -P {os.cpu_count() or 4} -I{{}} sh -c 'rsvg-convert -w {rw} -h {rh} \"{{}}\" -o \"${{0%.svg}}.png\" && rm \"{{}}\"' {{}}", shell=True, check=True)
    if preview:
        print("preview pngs in", outdir + "/png")
        return
    lst = open(f"{outdir}/list.txt", "w")
    for i in order:
        lst.write(f"file 'png/u{i:05d}.png'\nduration {1/FPS:.6f}\n")
    lst.write(f"file 'png/u{order[-1]:05d}.png'\n")
    lst.close()
    if sections:
        mus = music169(total + 1, sections)
        audio += duck(mus[:len(voice)], voice, 0.6) * 0.9
    audio = audio[: int(SR * total)]
    audio = audio / max(1.0, np.abs(audio).max() / 0.95)
    sf.write(f"{outdir}/audio.wav", np.clip(audio, -1, 1), SR)
    out = f"{WORK}/{name}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{outdir}/list.txt", "-i", f"{outdir}/audio.wav",
                    "-vf", f"fps={FPS},format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", out], check=True)
    print("done", out, flush=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    preview = "--preview" in args
    only = None
    scale = 1.0
    if "--only" in args:
        a, b = args[args.index("--only") + 1].split(":")
        only = (int(a), int(b))
    if "--scale" in args:
        scale = float(args[args.index("--scale") + 1])
    build("kuhonnaya_banda_operaciya_puzya", build_shots(), preview=preview, only=only, scale=scale)
