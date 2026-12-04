import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from anim import *

KX, TX, PX = 150, 482, 805
FR = (215, 265)


def ease(x):
    x = max(0, min(1, x))
    return x * x * (3 - 2 * x)


def cam(w, fx, z, st, dz=0.05):
    return camera(w, fx, CY, z * (1 + dz * ease(st["p"])), ay=1470)


def bob(st, amp=12):
    return -abs(math.sin(st["t"] * 11)) * amp if st["talk"] or st["speaking"] else 0


def blink(st, base, period=3.1, ph=0.0):
    """моргание: на 3 кадра глаза закрываются"""
    if base.get("eyes") in ("open", "half", "wide") and ((st["t"] + ph) % period) < 0.1:
        return dict(base, eyes="closed")
    return base


def talkm(st, ex, open_m="open"):
    """рот говорящего"""
    return dict(ex, mouth=open_m) if st["talk"] else ex


def rec_ui():
    s = ""
    for (x, y, dx, dy) in ((70, 470, 1, 1), (1010, 470, -1, 1), (70, 1840, 1, -1), (1010, 1840, -1, -1)):
        s += f'<path d="M{x},{y+dy*80} L{x},{y} L{x+dx*80},{y}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>'
    s += f'<circle cx="120" cy="540" r="18" fill="#E04A3A"/><text x="150" y="556" font-family="{SUBFONT}" font-weight="800" font-size="44" fill="#fff" stroke="{OUT}" stroke-width="6" paint-order="stroke">REC</text>'
    return s


def fixed_overlay(content):
    # «экранный» слой поверх камеры: вставляется в мир с обратной камерой не нужен — возвращаем маркер
    return content


# ================================================================ СЕРИЯ «ДИЕТА»
def dieta():
    def pal_lock(st):
        ex = blink(st, dict(eyes="half", brows="arch", mouth="smirk"))
        return camera(floor_room() + palych(*FR, talkm(st, ex), lock=True), 540, 900, 1.0 + 0.05 * ease(st["p"]), ay=900) if True else ""

    def k_angry(st):
        w = kitchen() + kipish(KX, CY, talkm(st, dict(eyes="open", brows="angry", mouth="line", vein=True)), bob(st, 16), steam=3) \
            + tosha(TX, CY, blink(st, dict(eyes="half", brows="flat", mouth="line", look=(-1, 0)))) \
            + puzya(PX, CY, blink(st, dict(eyes="open", brows="worried", mouth="frown", look=(-1, 0)), ph=1))
        return cam(w, 230, 2.0, st)

    def t_hungry(st):
        w = kitchen() + kipish(KX, CY, blink(st, dict(eyes="open", brows="angry", mouth="frown", look=(1, 0)))) \
            + tosha(TX, CY, talkm(st, dict(eyes="open", brows="worried", mouth="frown")), bob(st)) \
            + puzya(PX, CY, blink(st, dict(eyes="open", brows="worried", mouth="frown", look=(-1, 0)), ph=1))
        return cam(w, 482, 2.0, st)

    def p_code(st):
        w = kitchen() + kipish(KX, CY, dict(eyes="open", brows="arch", mouth="o", look=(1, 0))) \
            + tosha(TX, CY, dict(eyes="open", brows="arch", mouth="o", look=(1, 0))) \
            + puzya(PX, CY, talkm(st, blink(st, dict(eyes="open", brows="arch", mouth="whisper", look=(-1, 0))), "o"), bob(st, 8))
        if st["p"] > 0.45:
            w += sfx(690, 1150, "1-2-3-4", "#4CAF50", 64, -10)
        return cam(w, 760, 2.0, st)

    def click_shot(st):
        ex = dict(eyes="wide", brows="worried", mouth="o", look=(-1, 0), sweat=True)
        w = floor_room() + palych(*FR, ex, open_door=True, cream=True, cake=True)
        w += sfx(860, 900, "ЩЁЛК!", "#FFC53D", 90, -10)
        return camera(w, 560, 1000, 1.3 + 0.06 * ease(st["p"] * 3), ay=1000)

    def pal_cake(st):
        ex = blink(st, dict(eyes="open", brows="worried", mouth="line", look=(-1, 0), sweat=True))
        w = floor_room() + palych(*FR, talkm(st, ex), open_door=True, cream=True, cake=True)
        return camera(w, 560, 1000, 1.36 + 0.04 * ease(st["p"]), ay=1000)

    def end(st):
        w = kitchen() + kipish(KX, CY, dict(eyes="half", brows="angry", mouth="frown", look=(1, 0))) \
            + tosha(TX, CY, dict(eyes="half", brows="flat", mouth="line", look=(1, 0))) \
            + puzya(PX, CY, dict(eyes="happy", mouth="smile"), -abs(math.sin(st["t"] * 6)) * 10)
        return cam(w, 540, 1.0, st, 0.03)

    shots = [
        Shot(pal_lock, "d_pal1", "palych", "С понедельника я на диете!", sub_pos="bottom", sfx=[(0.05, click(0.4))]),
        Shot(k_angry, "d_k1", "kipish", "Палыч, там мой йогурт!"),
        Shot(t_hungry, "d_t1", "tosha", "А мне хлеб нужен! Я без хлеба безработный!"),
        Shot(p_code, "d_p1", "puzya", "Я знаю код… 1-2-3-4."),
        Shot(click_shot, dur=1.1, sfx=[(0.05, click(0.8)), (0.25, whoosh())]),
        Shot(pal_cake, "d_pal2", "palych", "Это… проверка вашей силы воли.", sub_pos="bottom", tail=0.7),
    ]
    build_episode("kuhonnaya_banda_dieta", shots, "А вы держали бы диету, как Палыч?", {4: COL["kipish"], 6: COL["palych"]}, end)


# ================================================================ СЕРИЯ «КТО ГРОМЧЕ»
def gromche():
    NIGHT["kuhonnaya_banda_gromche"] = True
    K = lambda st, ex, dy=0, steam=0: kipish(KX, CY, ex, dy, steam)

    def sleep_all(st):
        w = kitchen(True) + K(st, dict(eyes="closed", mouth="whistle"), 0, 3) + tosha(TX, CY, dict(eyes="closed", mouth="line")) \
            + puzya(PX, CY, dict(eyes="closed", mouth="smile")) + zzz(860, 1150 - 10 * math.sin(st["t"] * 3), 0.9)
        if st["p"] > 0.2:
            w += sfx(150, 1060, "фью-ю-ю", "#BFE0F3", 62, -12)
        return cam(w, 540, 1.0, st, 0.08)

    def t_quiet(st):
        w = kitchen(True) + K(st, dict(eyes="closed", mouth="whistle"), 0, 3) \
            + tosha(TX, CY, talkm(st, dict(eyes="oneopen", brows="angry", mouth="frown", look=(-1, 0))), bob(st, 8)) \
            + puzya(PX, CY, dict(eyes="closed", mouth="smile")) + zzz(860, 1150, 0.9)
        return cam(w, 330, 1.45, st)

    def k_notme(st):
        w = kitchen(True) + K(st, talkm(st, dict(eyes="open", brows="worried", mouth="line", sweat=True, look=(1, 0))), bob(st)) \
            + tosha(TX, CY, blink(st, dict(eyes="half", brows="angry", mouth="line", look=(-1, 0)))) + puzya(PX, CY, dict(eyes="closed", mouth="smile"))
        return cam(w, 230, 2.0, st)

    def p_sponge(st):
        w = kitchen(True) + K(st, dict(eyes="open", brows="worried", mouth="line", look=(1, 0))) \
            + tosha(TX, CY, dict(eyes="half", brows="angry", mouth="line", look=(1, 0))) \
            + puzya(PX, CY, talkm(st, blink(st, dict(eyes="open", brows="worried", mouth="frown", look=(-1, 0)))), bob(st, 10))
        return cam(w, 760, 2.0, st)

    def wide_talk(who, base_k, base_t, base_p, loud=0):
        def b(st):
            jit = lambda s: -abs(math.sin(st["t"] * 13 + s)) * loud
            w = kitchen(True)
            w += K(st, talkm(st, base_k) if who == "k" else base_k, bob(st, 16) if who == "k" else jit(0), 3 if loud else 0)
            w += tosha(TX, CY, talkm(st, base_t) if who == "t" else base_t, bob(st, 16) if who == "t" else jit(1))
            w += puzya(PX, CY, talkm(st, base_p) if who == "p" else base_p, bob(st, 16) if who == "p" else jit(2))
            if loud:
                w += sfx(170, 1020, "ФЬЮ-Ю!", "#BFE0F3", 70, -12)
            if loud > 12:
                w += sfx(480, 1010, "ЩЁЛК!", "#FFE08A", 70, 8)
            if loud > 20:
                w += sfx(820, 1120, "ПИ-И-И!", "#C5E8A8", 62, -6)
            return cam(w, 540, 1.08, st, 0.04)
        return b

    A = dict(eyes="open", brows="angry", mouth="line")

    def chaos(st):
        j = lambda s: -abs(math.sin(st["t"] * 16 + s)) * 35
        w = kitchen(True) + K(st, dict(eyes="wide", brows="angry", mouth="whistle"), j(0), 3) \
            + tosha(TX, CY, dict(eyes="open", brows="angry", mouth="open", look=(-1, 0)), j(1)) \
            + puzya(PX, CY, dict(eyes="open", brows="worried", mouth="open", look=(-1, 0)), j(2))
        w += sfx(170, 1020, "ФЬЮ-Ю!", "#BFE0F3", 74, -12) + sfx(480, 1010, "ЩЁЛК!", "#FFE08A", 74, 8) + sfx(820, 1120, "ПИ-И-И!", "#C5E8A8", 64, -6)
        return cam(w, 540, 1.0, st, 0.1)

    def pal_shout(st):
        ex = talkm(st, dict(eyes="open", brows="angry", mouth="line"))
        sh = (math.sin(st["t"] * 60) * 6) if st["talk"] else 0
        return camera(floor_room(True) + f'<g transform="translate({sh},0)">' + palych(*FR, ex) + '</g>', 540, 700, 1.15 + 0.1 * ease(st["p"] * 2), ay=700)

    def silence(st):
        w = kitchen(True) + K(st, dict(eyes="wide", brows="worried", mouth="line", look=(1, -0.3))) \
            + tosha(TX, CY, dict(eyes="wide", brows="worried", mouth="line", look=(1, -0.3))) \
            + puzya(PX, CY, dict(eyes="wide", brows="worried", mouth="wavy", look=(1, -0.3)))
        return cam(w, 540, 1.0, st, 0.02)

    def snoring(st):
        breathe = math.sin(st["t"] * 2.6)
        w = floor_room(True) + palych(*FR, dict(eyes="closed", brows="arch", mouth="snore" if breathe > -0.2 else "line"))
        w += sfx(760, 230 - 10 * breathe, "ХР-Р-Р!", "#BFE0F3", int(90 + 12 * breathe), -10)
        return camera(w, 540, 900, 1.0, ay=900)

    def end(st):
        w = kitchen(True) + K(st, dict(eyes="half", brows="angry", mouth="frown", look=(1, 0))) \
            + tosha(TX, CY, dict(eyes="half", brows="angry", mouth="frown", look=(1, 0))) \
            + puzya(PX, CY, dict(eyes="half", brows="worried", mouth="wavy", look=(1, 0))) + zzz(980, 1050 - 10 * math.sin(st["t"] * 3), 0.8)
        return cam(w, 540, 1.0, st, 0.03)

    shots = [
        Shot(sleep_all, dur=2.0, sfx=[(0.3, whistle(1.6))]),
        Shot(t_quiet, "g_t1", "tosha", "Кипиш, потише!", sfx=[(0.0, whistle(0.8) * 0.5)]),
        Shot(k_notme, "g_k1", "kipish", "Это не я, это Пузя булькает!"),
        Shot(p_sponge, "g_p1", "puzya", "Я губка, я не умею булькать!"),
        Shot(wide_talk("k", A, dict(eyes="half", brows="angry", mouth="line", look=(-1, 0)), dict(eyes="open", brows="worried", mouth="line", look=(-1, 0)), 6),
             "g_k2", "kipish", "Я вообще тише всех!", sfx=[(0.1, whistle(1.0) * 0.6)], tail=0.15),
        Shot(wide_talk("t", dict(eyes="open", brows="angry", mouth="line", look=(1, 0)), A, dict(eyes="open", brows="worried", mouth="line", look=(-1, 0)), 14),
             "g_t2", "tosha", "Нет, я тише!", sfx=[(0.1, whistle(0.9) * 0.6), (0.2, click()), (0.5, click())], tail=0.15),
        Shot(wide_talk("p", dict(eyes="open", brows="angry", mouth="line", look=(1, 0)), dict(eyes="open", brows="angry", mouth="line", look=(1, 0)), dict(eyes="open", brows="worried", mouth="line"), 22),
             "g_p2", "puzya", "Ш-ш-ш! Тише!", sfx=[(0.0, whistle(1.2) * 0.6), (0.1, click()), (0.4, click()), (0.3, tone_sweep(2000, 2600, 0.6, 0.12))], tail=0.1),
        Shot(chaos, dur=1.3, sfx=[(0.0, whistle(1.3) * 0.8), (0.1, click()), (0.35, click()), (0.6, click()), (0.85, click()), (0.0, tone_sweep(2100, 2800, 1.2, 0.15))]),
        Shot(pal_shout, "g_pal1", "palych", "ТИ-ХО!", sub_pos="bottom", lead=0.05, tail=0.3),
        Shot(silence, dur=1.0),
        Shot(snoring, dur=2.6, sfx=[(0.1, snore(2.4))], sub_pos="bottom", sub_text=("Хр-р-р…", "Хр", "palych")),
    ]
    build_episode("kuhonnaya_banda_gromche", shots, "Кто у вас дома храпит громче всех?", {3: COL["tosha"], 4: COL["palych"]}, end)


# ================================================================ СЕРИЯ «СЕЛФИ»
def selfi():
    def overlay_world(w):
        return w

    def t_pose(st):
        w = kitchen() + kipish(KX, CY, blink(st, dict(eyes="half", brows="angry", mouth="line", look=(1, 0)))) \
            + puzya(PX, CY, blink(st, dict(eyes="open", brows="arch", mouth="smile", look=(-1, 0)), ph=1)) \
            + tosha(TX, CY, talkm(st, dict(eyes="wink", brows="smug", mouth="smile")), -15 + bob(st, 10), shine=(int(st["t"] * 4) % 2 == 0))
        return cam(w, 482, 1.9, st) + rec_ui()

    def k_push(st):
        q = ease(st["t"] / 0.35)
        kx = -150 + (345 + 150) * q
        rot = 14 * q
        tx = 482 + (640 - 482) * q
        w = kitchen() + f'<g transform="rotate({rot} {tx} {CY})">' + tosha(tx, CY, dict(eyes="wide", brows="worried", mouth="o", look=(-1, 0))) + '</g>'
        w += puzya(PX + 100 * q, CY, dict(eyes="open", brows="worried", mouth="frown", look=(-1, 0)))
        w += kipish(kx, CY, talkm(st, dict(eyes="open", brows="smug", mouth="smile")), -20 + bob(st, 10))
        if q < 1:
            w += "".join(f'<line x1="{kx-160}" y1="{1250+i*45}" x2="{kx-240}" y2="{1240+i*45}" stroke="{OUT}" stroke-width="8" stroke-linecap="round"/>' for i in range(3))
        return cam(w, 470, 1.6, st) + rec_ui()

    def p_peek(st):
        up = 150 - 60 * ease(st["t"] / 0.4)
        w = kitchen() + f'<g transform="rotate(14 640 {CY})">' + tosha(640, CY, dict(eyes="half", brows="angry", mouth="frown", look=(1, 0))) + '</g>'
        w += kipish(345, CY, dict(eyes="half", brows="smug", mouth="smile", look=(1, 0)), -20)
        w += f'<g transform="translate(0,{up})">' + puzya(560, CY, talkm(st, dict(eyes="open", brows="arch", mouth="smile", look=(0, -1)), "o"), bob(st, 10)) + '</g>'
        return cam(w, 520, 1.6, st, 0.02) + rec_ui()

    def fall(st):
        q = ease(st["t"] / 0.9)
        j = lambda s: -abs(math.sin(st["t"] * 14 + s)) * 30
        WOW = dict(eyes="wide", brows="arch", mouth="o", look=(0, 1))
        w = kitchen() + kipish(KX, CY, talkm(st, WOW) if False else WOW, j(0)) + tosha(TX, CY, WOW, j(1)) \
            + puzya(PX, CY, talkm(st, dict(eyes="wide", brows="worried", mouth="line", look=(0, 1))), j(2) + bob(st, 10))
        px, py, rot = 480, 1380 + 320 * q, 35 * q * 3
        w += phone(px, py, 200, 380, rot, stand=False)
        if st["t"] > 0.85:
            w += sfx(800, 1690, "БАЦ!", "#FFC53D", 100, 10)
        return cam(w, 540, 1.0, st, 0.03)

    def pal_views(st):
        ex = blink(st, dict(eyes="open", brows="arch", mouth="smile", look=(1, 1)))
        p = floor_room() + palych(*FR, talkm(st, ex))
        p += phone(900, 1760, 260, 440, -6, screen="#ECEFF1")
        g = '<g transform="translate(906,1812) rotate(-6) scale(0.95)">'
        g += f'<rect x="-115" y="-510" width="230" height="220" rx="14" fill="#FFF1D8" stroke="{OUT}" stroke-width="5"/>'
        g += f'<path d="M-75,-340 l35,-60 l35,60 Z M5,-340 l30,-85 l30,85 Z" fill="#E7473B" stroke="{OUT}" stroke-width="5"/>'
        g += f'<circle cx="0" cy="-400" r="34" fill="#fff" opacity="0.85" stroke="{OUT}" stroke-width="5"/><polygon points="-10,-418 18,-400 -10,-382" fill="{OUT}"/>'
        views = int(100000 * ease(min(1, st["t"] / 2.2)))
        g += f'<text x="0" y="-235" font-family="{SUBFONT}" font-weight="800" font-size="40" text-anchor="middle" fill="{OUT}">{views:,}</text>'.replace(",", " ")
        g += f'<text x="0" y="-195" font-family="{SUBFONT}" font-weight="700" font-size="24" text-anchor="middle" fill="#6B7780">просмотров</text>'
        g += heart(-60, -125, 0.5 + 0.06 * math.sin(st["t"] * 8)) + f'<text x="-20" y="-110" font-family="{SUBFONT}" font-weight="800" font-size="32" fill="{OUT}">25K</text></g>'
        return p + g

    def end(st):
        w = kitchen() + kipish(KX, CY, dict(eyes="happy", mouth="smile"), -abs(math.sin(st["t"] * 6)) * 10) \
            + tosha(TX, CY, dict(eyes="wink", brows="smug", mouth="smile"), -abs(math.sin(st["t"] * 6 + 1)) * 10, shine=True) \
            + puzya(PX, CY, dict(eyes="happy", mouth="smile"), -abs(math.sin(st["t"] * 6 + 2)) * 10)
        return cam(w, 540, 1.0, st, 0.03)

    shots = [
        Shot(t_pose, "s_t1", "tosha", "Я самый блестящий, я первый!", sfx=[(0.05, pop(1200))]),
        Shot(k_push, "s_k1", "kipish", "Подвинься, у меня красный — это стиль!", lead=0.35, sfx=[(0.0, whoosh()), (0.3, bang() * 0.3)]),
        Shot(p_peek, "s_p0", "puzya", "А меня видно?", lead=0.3, sfx=[(0.05, pop(800))]),
        Shot(fall, "s_p1", "puzya", "Ой-ой-ой! Телефон!", lead=0.25, sfx=[(0.0, whoosh(0.8)), (0.85, bang())], tail=0.5),
        Shot(pal_views, "s_pal1", "palych", "Сто тысяч просмотров. Подпись: «Кухня сошла с ума».", sub_pos=1030, tail=0.7),
    ]
    build_episode("kuhonnaya_banda_selfi", shots, "Кто из троих вышел лучше всех?", {1: COL["kipish"], 3: COL["tosha"], 5: COL["puzya"]}, end)


# ================================================================ СЕРИЯ «ПАРОЛЬ ОТ WI-FI»
def ding():
    t = np.linspace(0, 0.9, int(SR * 0.9), False)
    return ((np.sin(2 * np.pi * 1760 * t) * 0.5 + np.sin(2 * np.pi * 2637 * t) * 0.25) * np.exp(-t * 6) * 0.35).astype(np.float32)


def buzz(dur=0.45):
    t = np.linspace(0, dur, int(SR * dur), False)
    sq = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5
    env = np.minimum(1, np.minimum(t / 0.01, (dur - t) / 0.05))
    return (sq * env * 0.16).astype(np.float32)


def tick():
    return click(0.25)


def wifi_screen(x, y, w, h, st, mode, dots=0, shake=0):
    """Содержимое экрана телефона phone(x, y, w, h): mode = load | pass | wrong."""
    cx, cy = x + shake, y - 35 - h / 2
    k = (w - 26) / 250  # рисуем в координатах экрана шириной 250
    g = f'<g transform="translate({cx},{cy}) scale({k})">'
    if mode == "load":
        a = st["t"] * 360
        for i in range(8):
            ang = math.radians(a + i * 45)
            op = 0.15 + 0.85 * i / 7
            g += f'<circle cx="{math.cos(ang)*55:.1f}" cy="{math.sin(ang)*55 - 40:.1f}" r="13" fill="#4A6278" opacity="{op:.2f}"/>'
        g += f'<text x="0" y="90" font-family="{SUBFONT}" font-weight="800" font-size="38" text-anchor="middle" fill="#E04A3A">Нет сети</text>'
    else:
        # иконка Wi-Fi
        for r in (70, 46, 22):
            g += f'<path d="M{-r},{-130 + 0.0} A{r},{r} 0 0 1 {r},-130" fill="none" stroke="#4A6278" stroke-width="12" stroke-linecap="round" transform="translate(0,{r*0.55})"/>'
        g += f'<circle cx="0" cy="-88" r="9" fill="#4A6278"/>'
        g += f'<text x="0" y="-20" font-family="{SUBFONT}" font-weight="800" font-size="34" text-anchor="middle" fill="#2B2B2B">«Кухня»</text>'
        col = "#E04A3A" if mode == "wrong" else "#4A6278"
        g += f'<rect x="-105" y="15" width="210" height="70" rx="14" fill="#fff" stroke="{col}" stroke-width="6"/>'
        g += f'<text x="0" y="66" font-family="{SUBFONT}" font-weight="800" font-size="40" text-anchor="middle" fill="#2B2B2B">{"•" * dots}</text>'
        if mode == "wrong":
            for i, wd in enumerate(("Неверный", "пароль")):
                g += f'<text x="0" y="{135 + i * 40}" font-family="{SUBFONT}" font-weight="800" font-size="36" text-anchor="middle" fill="#E04A3A">{wd}</text>'
    return g + '</g>'


def wifi():
    PH = (308, CY + 45, 104, 200)  # узкий телефон на краю столешницы, в щели между Кипишем и Тошей (лица не закрывает)

    def ph(st, mode="load", dots=0, shake=0):
        x, y, w, h = PH
        return phone(x + shake, y, w, h) + wifi_screen(x, y, w, h, st, mode, dots, shake)

    def k_panic(st):
        sh = math.sin(st["t"] * 50) * 5
        w = kitchen() + tosha(TX, CY, blink(st, dict(eyes="open", brows="worried", mouth="o", look=(-1, 0)))) \
            + puzya(PX, CY, blink(st, dict(eyes="wide", brows="worried", mouth="o", look=(-1, 0)), ph=1)) \
            + f'<g transform="translate({sh},0)">' + kipish(KX, CY, talkm(st, dict(eyes="wide", brows="worried", mouth="open")), bob(st, 18), steam=3) + '</g>' \
            + ph(st)
        return cam(w, 250, 1.9, st, 0.08)

    def t_smug(st):
        w = kitchen() + kipish(KX, CY, blink(st, dict(eyes="open", brows="worried", mouth="frown", look=(1, 0)))) \
            + puzya(PX, CY, blink(st, dict(eyes="open", brows="arch", mouth="o", look=(-1, 0)), ph=1)) \
            + tosha(TX, CY, talkm(st, dict(eyes="half", brows="smug", mouth="smirk")), -10 + bob(st, 8), shine=(int(st["t"] * 4) % 2 == 0)) \
            + ph(st)
        return cam(w, 420, 1.8, st)

    def screen(st):
        t = st["t"]
        dots = min(8, int(t / 0.11))
        wrong = t > 1.15
        shake = math.sin(t * 70) * 14 if 1.15 < t < 1.5 else 0
        x, y, w, h = 540, 1560, 560, 1000
        bg = kitchen() + '<rect width="1080" height="1920" fill="#000" opacity="0.45"/>'
        g = bg + phone(x + shake, y, w, h, stand=False) + wifi_screen(x, y, w, h, st, "wrong" if wrong else "pass", dots, shake)
        if wrong:
            g += sfx(540, 470, "БЗЗ!", "#E04A3A", 110, -6)
        return g

    def t_drop(st):
        w = kitchen() + kipish(KX, CY, blink(st, dict(eyes="open", brows="worried", mouth="line", look=(1, 0)))) \
            + puzya(PX, CY, blink(st, dict(eyes="open", brows="worried", mouth="frown", look=(-1, 0)), ph=1)) \
            + tosha(TX, CY, talkm(st, dict(eyes="wide", brows="worried", mouth="wavy", sweat=True), "o"), 8) \
            + ph(st, "wrong", 8)
        return cam(w, 440, 2.0, st, 0.1)

    def k_rage(st):
        sh = math.sin(st["t"] * 60) * 7
        w = kitchen() + tosha(TX, CY, blink(st, dict(eyes="wide", brows="worried", mouth="line", look=(-1, 0)))) \
            + puzya(PX, CY, blink(st, dict(eyes="wide", brows="worried", mouth="o", look=(-1, 0)), ph=1)) \
            + f'<g transform="translate({sh},0)">' + kipish(KX, CY, talkm(st, dict(eyes="open", brows="angry", mouth="line", vein=True)), bob(st, 20), steam=3) + '</g>' \
            + ph(st, "wrong", 8)
        if st["p"] > 0.45:
            w += sfx(260, 1020, "ФЬЮ-Ю!", "#BFE0F3", 74, -12)
        return cam(w, 240, 2.0, st, 0.12)

    def p_guilty(st):
        w = kitchen() + kipish(KX, CY, dict(eyes="open", brows="angry", mouth="line", look=(1, 0))) \
            + tosha(TX, CY, dict(eyes="open", brows="worried", mouth="line", look=(1, 0))) \
            + puzya(PX, CY, talkm(st, blink(st, dict(eyes="open", brows="worried", mouth="wavy", look=(-1, 0), sweat=True)), "o"), bob(st, 10))
        if st["p"] > 0.6:
            w += sfx(720, 1080, "буль", "#BFE0F3", 58, 8)
        return cam(w, 760, 2.0, st)

    def turn(st):
        q = st["t"] > 0.35
        lk = (1, 0) if q else (0, 0)
        w = kitchen() + kipish(KX, CY, dict(eyes="half", brows="angry", mouth="line", look=lk)) \
            + tosha(TX, CY, dict(eyes="half", brows="angry", mouth="line", look=lk)) \
            + puzya(PX, CY, dict(eyes="wide", brows="worried", mouth="wavy", look=(-1, 0), sweat=True), -abs(math.sin(st["t"] * 14)) * (6 if q else 0)) \
            + ph(st, "wrong", 8)
        return cam(w, 540, 1.05, st, 0.04)

    def pal1(st):
        ex = blink(st, dict(eyes="half", brows="arch", mouth="smirk"))
        return camera(floor_room() + palych(*FR, talkm(st, ex)), 540, 900, 1.0 + 0.05 * ease(st["p"]), ay=900)

    def pal2(st):
        ex = blink(st, dict(eyes="half", brows="arch", mouth="line"))
        return camera(floor_room() + palych(*FR, talkm(st, ex)), 470, 640, 1.3 + 0.12 * ease(st["p"]), ay=760)

    def stare(st):
        q = ease(st["t"] / 0.4)
        w = kitchen() + kipish(KX, CY, dict(eyes="wide", brows="worried", mouth="line", look=(1, -0.6), sweat=st["t"] > 0.6)) \
            + tosha(TX, CY, dict(eyes="half", brows="angry", mouth="line", look=(-1, 0) if q > 0.5 else (0, 0))) \
            + puzya(PX, CY, dict(eyes="half", brows="angry", mouth="line", look=(-1, 0) if q > 0.5 else (0, 0)))
        return camera(w, 380 - 120 * ease(st["p"]), CY, 1.15 + 0.6 * ease(st["p"]), ay=1470)

    def k_quiet(st):
        w = kitchen() + tosha(TX, CY, dict(eyes="half", brows="angry", mouth="line", look=(-1, 0))) \
            + puzya(PX, CY, dict(eyes="half", brows="angry", mouth="line", look=(-1, 0))) \
            + kipish(KX, CY, talkm(st, dict(eyes="open", brows="worried", mouth="wavy", look=(1, -0.7), sweat=True), "whisper"), 6)
        return cam(w, 220, 2.2, st, 0.05)

    def end(st):
        w = kitchen() + kipish(KX, CY, dict(eyes="open", brows="worried", mouth="wavy", look=(1, -0.6), sweat=True)) \
            + tosha(TX, CY, dict(eyes="half", brows="smug", mouth="smirk", look=(-1, 0)), -abs(math.sin(st["t"] * 6 + 1)) * 8) \
            + puzya(PX, CY, dict(eyes="happy", mouth="smile"), -abs(math.sin(st["t"] * 6 + 2)) * 10) \
            + ph(st, "wrong", 8)
        return cam(w, 540, 1.0, st, 0.03)

    shots = [
        Shot(k_panic, "W01", "kipish", "А-а-а! Интернет пропал!", lead=0.1, sfx=[(0.0, whistle(1.4) * 0.6)]),
        Shot(t_smug, "W02", "tosha", "Спокойно. Я знаю пароль.", sfx=[(0.05, ding())]),
        Shot(screen, dur=1.9, sfx=[(0.11 * i, click(0.2)) for i in range(8)] + [(1.15, buzz())]),
        Shot(t_drop, "W03", "tosha", "…Его поменяли.", lead=0.3, tail=0.3),
        Shot(k_rage, "W04", "kipish", "Кто посмел?! Я ЗАКИПАЮ!", lead=0.1, sfx=[(0.3, whistle(1.6) * 0.8)], tail=0.25),
        Shot(p_guilty, "W05", "puzya", "Я ничего не трогала! Я только помыла роутер…", sfx=[(1.6, pop(300))], tail=0.3),
        Shot(turn, dur=1.2, sfx=[(0.3, whoosh(0.4))]),
        Shot(pal1, "W06", "palych", "Роутер в порядке. Пароль сменил я.", sub_pos="bottom", sfx=[(0.05, click(0.4))]),
        Shot(pal2, "W07", "palych", "Новый пароль: «Кто съел мой сыр».", sub_pos="bottom", tail=0.5),
        Shot(stare, dur=1.7, sfx=[(0.1 + 0.5 * i, tick()) for i in range(4)]),
        Shot(k_quiet, "W08", "kipish", "…А это с пробелами?", lead=0.2, tail=0.7),
    ]
    build_episode("kuhonnaya_banda_wifi", shots, "А у вас дома кто главный по Wi-Fi?", {5: COL["kipish"], 7: COL["palych"]}, end)


# ================================================================ СЕРИЯ «ТАЙНЫЙ САНТА»
def bells(dur=1.2, vol=0.22):
    """бубенцы: серия звонких «динь» + шорох"""
    n = int(SR * dur)
    out = np.zeros(n, np.float32)
    rs = np.random.RandomState(9)
    for k in range(9):
        st = int(k * n / 10 + rs.randint(0, 600))
        L = min(n - st, int(SR * 0.35))
        t = np.arange(L) / SR
        f = 2600 + rs.randint(-300, 300)
        out[st:st + L] += (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t * 14) * vol
        out[st:st + L] += rs.randn(L).astype(np.float32) * np.exp(-t * 40) * vol * 0.5
    return out


def sad_horn():
    return np.concatenate([tone_sweep(392, 370, 0.35, 0.14), tone_sweep(370, 349, 0.35, 0.14), tone_sweep(349, 262, 0.8, 0.14)])


def snow_window(t):
    """снежинки в окне кухни (окно 440..690 x 720..945)"""
    s = ""
    for i in range(14):
        x = 450 + (i * 37) % 230 + 6 * math.sin(t * 2 + i)
        y = 725 + ((i * 53 + t * 60) % 215)
        s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{4 + i % 3}" fill="#fff" opacity="0.9"/>'
    return s


def pack_descaler(x, base):
    """пачка «АНТИНАКИПИН» лёжа на столешнице перед Кипишем"""
    w, h = 210, 96
    g = f'<rect x="{x-w/2}" y="{base-h}" width="{w}" height="{h}" rx="10" fill="#5AC8FA" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
    g += f'<rect x="{x-w/2+10}" y="{base-h+12}" width="{w-20}" height="40" rx="6" fill="#fff"/>'
    g += f'<text x="{x}" y="{base-h+42}" font-family="{SUBFONT}" font-weight="800" font-size="23" text-anchor="middle" fill="#E04A3A">АНТИНАКИПИН</text>'
    g += f'<text x="{x}" y="{base-14}" font-family="{SUBFONT}" font-weight="800" font-size="22" text-anchor="middle" fill="#fff" stroke="{OUT}" stroke-width="3" paint-order="stroke">для чайников</text>'
    return g


def pack_sponge(x, base):
    """новая губка в прозрачной упаковке"""
    w, h = 190, 80
    g = f'<rect x="{x-w/2+20}" y="{base-h+18}" width="{w-40}" height="{h-26}" fill="#F4D154" stroke="{OUT}" stroke-width="5"/>'
    g += f'<rect x="{x-w/2+20}" y="{base-h+18}" width="{w-40}" height="18" fill="#4CAF50" stroke="{OUT}" stroke-width="5"/>'
    g += f'<rect x="{x-w/2}" y="{base-h}" width="{w}" height="{h}" rx="14" fill="#DFF3FF" opacity="0.45" stroke="{OUT}" stroke-width="{LW*0.7}"/>'
    g += f'<rect x="{x+20}" y="{base-h-14}" width="70" height="30" rx="5" fill="#E04A3A" stroke="{OUT}" stroke-width="4"/>'
    g += f'<text x="{x+55}" y="{base-h+9}" font-family="{SUBFONT}" font-weight="800" font-size="20" text-anchor="middle" fill="#fff">NEW</text>'
    g += f'<path d="M{x-w/2+12},{base-h+12} L{x-w/2+40},{base-12}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>'
    return g


def breadbox(x, base, t=0):
    """открытая пустая хлебница (крышка-рулон поднята)"""
    w, h = 230, 100
    g = f'<path d="M{x-w/2},{base} L{x-w/2},{base-h+30} Q{x-w/2},{base-h} {x-w/2+30},{base-h} L{x+w/2-30},{base-h} Q{x+w/2},{base-h} {x+w/2},{base-h+30} L{x+w/2},{base} Z" fill="#B97A4A" stroke="{OUT}" stroke-width="{LW*0.8}"/>'
    g += f'<rect x="{x-w/2+16}" y="{base-h+30}" width="{w-32}" height="{h-42}" rx="6" fill="#3B2A20"/>'
    g += f'<path d="M{x-w/2+6},{base-h+28} Q{x},{base-h-26} {x+w/2-6},{base-h+28}" fill="#C98A59" stroke="{OUT}" stroke-width="{LW*0.7}"/>'
    # крошка и паутинка — «пусто»
    g += f'<circle cx="{x+40}" cy="{base-18}" r="5" fill="#D9944E"/>'
    g += f'<path d="M{x-w/2+16},{base-h+30} l40,0 M{x-w/2+16},{base-h+30} l0,40 M{x-w/2+16},{base-h+30} l30,30 M{x-w/2+36},{base-h+30} q-6,14 -20,20 M{x-w/2+46},{base-h+30} q-14,24 -30,30" stroke="#9E9E9E" stroke-width="2.5" fill="none"/>'
    return g


def santa():
    NIGHT["kuhonnaya_banda_santa"] = True
    GB = CY + 100  # линия «переднего края» столешницы для предметов (ниже ртов героев)
    G0 = dict(k=0, p=0, t=0)

    def bg(st):
        return kitchen(True) + snow_window(st["t"]) + garland(st["t"], 600)

    def items(st, opened):
        """opened: множество героев, уже открывших подарок"""
        w = ""
        w += pack_descaler(KX + 40, GB) if "k" in opened else gift(KX + 40, GB, 140, 70, "#4CAF50", "#FFD43B")
        w += breadbox(TX, GB) if "t" in opened else gift(TX, GB, 150, 70, "#E04A3A", "#FFD43B")
        w += pack_sponge(PX, GB) if "p" in opened else gift(PX, GB, 140, 70, "#5AC8FA", "#E04A3A")
        return w

    def opening(st):
        j = lambda s_: -abs(math.sin(st["t"] * 7 + s_)) * 12
        w = bg(st) + kipish(KX, CY, blink(st, dict(eyes="happy", mouth="smile")), j(0)) \
            + tosha(TX, CY, talkm(st, dict(eyes="open", brows="arch", mouth="smile")), bob(st, 10)) \
            + puzya(PX, CY, blink(st, dict(eyes="happy", mouth="smile")), j(2)) + items(st, set())
        return cam(w, 540, 1.0, st, 0.06)

    def k_gift(st):
        sh = math.sin(st["t"] * 55) * 5 if st["p"] > 0.35 else 0
        w = bg(st) + tosha(TX, CY, blink(st, dict(eyes="open", brows="worried", mouth="o", look=(-1, 0)))) \
            + f'<g transform="translate({sh},0)">' + kipish(KX, CY, talkm(st, dict(eyes="open", brows="angry", mouth="line", vein=st["p"] > 0.4)), bob(st, 16), steam=3 if st["p"] > 0.35 else 0) + '</g>' \
            + items(st, {"k"})
        return cam(w, 230, 1.95, st, 0.08)

    def p_gift(st):
        w = bg(st) + tosha(TX, CY, dict(eyes="open", brows="worried", mouth="line", look=(1, 0))) \
            + puzya(PX, CY, talkm(st, blink(st, dict(eyes="open", brows="worried", mouth="frown", sweat=True, look=(-1, 0.6))), "wavy"), bob(st, 8), bubbles=False) \
            + items(st, {"k", "p"})
        return cam(w, 770, 2.0, st, 0.06)

    def t_gift(st):
        w = bg(st) + kipish(KX, CY, dict(eyes="half", brows="angry", mouth="frown", look=(1, 0))) \
            + puzya(PX, CY, dict(eyes="open", brows="worried", mouth="frown", look=(-1, 0)), bubbles=False) \
            + tosha(TX, CY, talkm(st, blink(st, dict(eyes="half", brows="flat", mouth="line", look=(0, 0.7)))), 0) \
            + items(st, {"k", "p", "t"})
        if st["p"] > 0.55:
            w += sfx(600, 1200, "…", "#BFE0F3", 90, 0)
        return cam(w, 482, 1.9, st, 0.05)

    def k_who(st):
        sh = math.sin(st["t"] * 60) * 8
        w = bg(st) + tosha(TX, CY, dict(eyes="half", brows="angry", mouth="line", look=(-1, 0))) \
            + puzya(PX, CY, dict(eyes="open", brows="worried", mouth="line", look=(-1, 0)), bubbles=False) \
            + f'<g transform="translate({sh},0)">' + kipish(KX, CY, talkm(st, dict(eyes="open", brows="angry", mouth="line", vein=True)), bob(st, 20), steam=3) + '</g>' \
            + items(st, {"k", "p", "t"})
        w += sfx(300, 1010, "ФЬЮ-Ю!", "#BFE0F3", 70, -12)
        return cam(w, 420, 1.35, st, 0.12)

    def pal_room(lock=False, ex=None):
        def b(st):
            e = blink(st, ex)
            r = floor_room(True) + garland(st["t"], 160, sag=40)
            r += palych(*FR, talkm(st, e), lock=lock) + santa_hat(FR[0] + 470, FR[1] + 20, 0.9, 20)
            if lock:
                r += ribbon_bow(FR[0] + 325, FR[1] + 860, 0.9)
            return r
        return b

    def pal1(st):
        return camera(pal_room(False, dict(eyes="half", brows="arch", mouth="smirk"))(st), 540, 900, 1.0 + 0.05 * ease(st["p"]), ay=900)

    def p_sly(st):
        w = bg(st) + kipish(KX, CY, dict(eyes="half", brows="angry", mouth="line", look=(1, 0))) \
            + tosha(TX, CY, dict(eyes="half", brows="angry", mouth="line", look=(1, 0))) \
            + puzya(PX, CY, talkm(st, dict(eyes="half", brows="smug", mouth="smirk", look=(-1, 0)), "o"), bob(st, 8), bubbles=False) \
            + items(st, {"k", "p", "t"})
        return cam(w, 760, 1.9, st, 0.05)

    def pal_lock(st):
        b = pal_room(True, dict(eyes="half", brows="worried", mouth="line", sweat=st["p"] > 0.5))(st)
        if st["p"] > 0.62:  # наезд на замок с бантом
            q = ease((st["p"] - 0.62) / 0.3)
            return camera(b, 540 + (FR[0] + 325 - 540) * q, 900 + (FR[1] + 870 - 900) * q, 1.0 + 0.6 * q, ay=900 + 100 * q)
        return camera(b, 540, 900, 1.0, ay=900)

    def k_final(st):
        j = lambda s_: -abs(math.sin(st["t"] * 6 + s_)) * 10
        w = bg(st) + tosha(TX, CY, dict(eyes="half", brows="smug", mouth="smirk", look=(-1, 0)), j(1)) \
            + puzya(PX, CY, dict(eyes="happy", mouth="smile"), j(2)) \
            + kipish(KX, CY, talkm(st, dict(eyes="wink", brows="smug", mouth="smile")), bob(st, 12)) \
            + items(st, {"k", "p", "t"})
        return cam(w, 380, 1.4, st, 0.05)

    def end(st):
        j = lambda s_: -abs(math.sin(st["t"] * 6 + s_)) * 10
        w = bg(st) + kipish(KX, CY, dict(eyes="wink", brows="smug", mouth="smile"), j(0)) \
            + tosha(TX, CY, dict(eyes="half", brows="smug", mouth="smirk"), j(1)) \
            + puzya(PX, CY, dict(eyes="happy", mouth="smile"), j(2)) + items(st, {"k", "p", "t"})
        return cam(w, 540, 1.0, st, 0.03)

    shots = [
        Shot(opening, "N01", "tosha", "Тайный Санта! Открываем подарки!", sfx=[(0.0, bells(1.4))]),
        Shot(k_gift, "N02", "kipish", "Средство от накипи?! Это что, намёк?!", sfx=[(0.0, whoosh(0.3)), (1.0, whistle(1.4) * 0.6)], tail=0.3),
        Shot(p_gift, "N03", "puzya", "Новая губка… Меня что, заменяют?", sfx=[(0.0, whoosh(0.3))], tail=0.2),
        Shot(t_gift, "N04", "tosha", "А мне — хлебница. Пустая.", sfx=[(0.0, whoosh(0.3)), (0.4, sad_horn())], tail=0.7),
        Shot(k_who, "N05", "kipish", "Кто это подарил?!", lead=0.05, sfx=[(0.0, whistle(1.2) * 0.8)], tail=0.25),
        Shot(pal1, "N06", "palych", "Я. Подарки должны быть полезными.", sub_pos="bottom", sfx=[(0.0, bells(0.9, 0.15))], tail=0.4),
        Shot(p_sly, "N07", "puzya", "Палыч, а тебе что подарили?"),
        Shot(pal_lock, "N08", "palych", "Замок. На мою дверь. От вас.", sub_pos="bottom", sfx=[(0.0, click(0.6))], tail=0.8),
        Shot(k_final, "N09", "kipish", "Подарки должны быть полезными!", sfx=[(0.0, pop(1000))], tail=0.4),
    ]
    build_episode("kuhonnaya_banda_santa", shots, "А что самое «полезное» вам дарили на Новый год?", {3: COL["kipish"], 4: COL["kipish"]}, end)


if __name__ == "__main__":
    for e in sys.argv[1:]:
        {"dieta": dieta, "gromche": gromche, "selfi": selfi, "wifi": wifi, "santa": santa}[e]()
