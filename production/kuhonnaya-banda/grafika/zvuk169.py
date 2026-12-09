# Звук и музыка для длинных серий «Кухонной банды» (16:9): эпик, погоня, грусть, рассвет + новые шумы.
import numpy as np, math
from anim import SR, NOTE, _pluck, _harp, _pad, _kick, _hat, tone_sweep, click, bang, whoosh, pop, snore, whistle

RS = np.random.RandomState(42)


def env_adsr(n, a=0.01, r=0.2):
    t = np.arange(n) / SR
    dur = n / SR
    return np.minimum(1, np.minimum(t / max(a, 1e-4), np.maximum(0, (dur - t)) / max(r, 1e-4)))


def saw(f, dur, nh=8, vol=0.1, a=0.05, r=0.3, vib=0.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5.2 * t) if vib else 0)
    w = sum(np.sin(k * ph) / k for k in range(1, nh + 1))
    return (w * env_adsr(n, a, r) * vol).astype(np.float32)


def taiko(vol=0.6, f=55):
    n = int(SR * 0.6)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * (f + 60 * np.exp(-t * 25)) * t) * np.exp(-t * 6)
    s += RS.randn(n) * np.exp(-t * 30) * 0.25
    return (s * vol).astype(np.float32)


def tom(f=110, vol=0.35):
    n = int(SR * 0.35)
    t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * (f + 40 * np.exp(-t * 20)) * t) * np.exp(-t * 10) + RS.randn(n) * np.exp(-t * 40) * 0.15) * vol).astype(np.float32)


def snare(vol=0.25):
    n = int(SR * 0.22)
    t = np.arange(n) / SR
    return ((RS.randn(n) * np.exp(-t * 18) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5) * vol).astype(np.float32)


def celesta(f, dur=1.2, vol=0.08):
    n = int(SR * dur)
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 8)
    return (w * np.exp(-t * 3.5) * np.minimum(1, t / 0.003) * vol).astype(np.float32)


def piano(f, dur=2.0, vol=0.12):
    n = int(SR * dur)
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.25 * np.sin(6 * np.pi * f * t) * np.exp(-t * 5)
    return (w * np.exp(-t * 1.6) * np.minimum(1, t / 0.004) * vol).astype(np.float32)


def choir(fs, dur, vol=0.05):
    n = int(SR * dur)
    t = np.arange(n) / SR
    w = 0
    for i, f in enumerate(fs):
        for d in (-0.4, 0.4):
            ph = 2 * np.pi * (f + d) * t + 0.6 * np.sin(2 * np.pi * (4.8 + i * 0.3) * t)
            w = w + np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    w = w / (len(fs) * 2)
    return (w * env_adsr(n, 0.5, 0.6) * vol).astype(np.float32)


# аккорды: (бас, [ноты])
CH = {
    "Dm": (50, [62, 65, 69]), "Bb": (46, [58, 62, 65]), "F": (53, [60, 65, 69]), "C": (48, [60, 64, 67]),
    "A": (45, [61, 64, 69]), "Gm": (55, [58, 62, 67]), "G": (43, [59, 62, 67]), "Am": (45, [60, 64, 69]),
    "Em": (52, [59, 64, 67]), "D": (50, [62, 66, 69]), "Bm": (47, [59, 62, 66]), "Fmaj7": (53, [64, 69, 72, 76]),
    "Em7": (52, [62, 67, 71, 74]), "Dm7": (50, [60, 65, 69, 72]), "Cmaj7": (48, [59, 64, 67, 71]), "E": (52, [59, 64, 68]),
}
PROG = {
    "epic": ["Dm", "Bb", "F", "C"], "chase": ["Dm", "Bb", "Gm", "A"], "triumph": ["C", "G", "Am", "F"],
    "warm": ["Fmaj7", "Em7", "Dm7", "Cmaj7"], "sad": ["Am", "F", "C", "G"], "night": ["Em", "C", "D", "Bm"],
    "dawn": ["F", "C", "Dm", "C"], "sneak": ["Em", "Em", "C", "E"], "play": ["C", "Am", "F", "G"], "drama": ["Dm", "Dm", "Bb", "A"],
}
BPM = dict(epic=92, chase=150, triumph=118, warm=80, sad=64, night=70, dawn=76, sneak=108, play=112, drama=90, adventure=100)


def music169(total, sections):
    out = np.zeros(int(SR * (total + 3)), np.float32)

    def put(clip, t, buf=None):
        b = out if buf is None else buf
        i = int(t * SR)
        if 0 <= i < len(b):
            b[i:i + len(clip)] += clip[:len(b) - i]

    for (t0, t1, style) in sections:
        if style in ("none", None):
            continue
        sec = np.zeros_like(out)
        bpm = BPM.get(style, 100)
        beat = 60 / bpm
        prog = PROG.get(style if style != "adventure" else "epic")
        t = t0
        k = 0  # номер доли
        while t < t1 - 0.05:
            bar = k // 4
            bass, ch = CH[prog[bar % 4]]
            on_bar = k % 4 == 0
            if style in ("epic", "adventure"):
                if on_bar:
                    put(saw(NOTE(bass - 12), beat * 4, 6, 0.06, 0.1, 0.5), t, sec)
                    put(choir([NOTE(n) for n in ch], beat * 4, 0.05 if style == "epic" else 0.035), t, sec)
                    if style == "epic":
                        put(saw(NOTE(ch[0]), beat * 4, 7, 0.025, 0.12, 0.5, vib=0.3) + saw(NOTE(ch[1]), beat * 4, 7, 0.022, 0.12, 0.5, vib=0.3), t, sec)
                for j in range(4):  # остинато струнных восьмыми/шестнадцатыми
                    n = bass + (12 if j % 2 else 0)
                    put(saw(NOTE(n), beat / 4 * 0.9, 5, 0.03, 0.005, 0.05), t + j * beat / 4, sec)
                if k % 4 in (0, 2):
                    put(taiko(0.55 if k % 4 == 0 else 0.35), t, sec)
                if k % 8 == 7:
                    put(tom(140, 0.3), t, sec); put(tom(110, 0.3), t + beat / 2, sec)
            elif style == "chase":
                if on_bar:
                    put(saw(NOTE(bass - 12), beat * 4, 6, 0.06, 0.02, 0.2), t, sec)
                    put(saw(NOTE(ch[0]), beat * 2, 7, 0.03, 0.02, 0.3) + saw(NOTE(ch[2]), beat * 2, 7, 0.025, 0.02, 0.3), t, sec)
                for j in range(4):
                    put(saw(NOTE(bass + (0, 12, 7, 12)[j]), beat / 4 * 0.8, 5, 0.035, 0.003, 0.04), t + j * beat / 4, sec)
                put(taiko(0.45), t, sec) if k % 2 == 0 else put(snare(0.22), t, sec)
                put(_hat(0.05), t + beat / 2, sec)
            elif style == "triumph":
                if on_bar:
                    put(saw(NOTE(bass - 12), beat * 4, 6, 0.06, 0.05, 0.4), t, sec)
                    for n in ch:
                        put(saw(NOTE(n), beat * 4, 7, 0.022, 0.06, 0.5, vib=0.25), t, sec)
                    put(choir([NOTE(n + 12) for n in ch], beat * 4, 0.035), t, sec)
                mel = ch + [ch[0] + 12]
                put(celesta(NOTE(mel[k % 4] + 12), 1.0, 0.06), t, sec)
                put(_kick(0.4), t, sec) if k % 2 == 0 else put(snare(0.18), t, sec)
                put(_hat(0.05), t + beat / 2, sec)
            elif style == "warm":
                if on_bar:
                    put(_pad([NOTE(n) for n in ch], beat * 4, 0.05), t, sec)
                    put(_harp(NOTE(bass - 12), beat * 4, 0.12), t, sec)
                arp = ch + [ch[1] + 12]
                put(_harp(NOTE(arp[k % len(arp)] + 12), beat * 2, 0.05), t, sec)
                put(_harp(NOTE(arp[(k + 2) % len(arp)] + 12), beat * 2, 0.035), t + beat / 2, sec)
            elif style == "dawn":
                if on_bar:
                    put(_pad([NOTE(n) for n in ch], beat * 4, 0.05), t, sec)
                    put(piano(NOTE(bass - 12), beat * 4, 0.1), t, sec)
                put(_harp(NOTE(ch[k % 3] + 12), beat * 2, 0.05), t, sec)
                if k % 2 == 1:
                    put(celesta(NOTE(ch[(k // 2) % 3] + 24), 1.0, 0.035), t, sec)
            elif style == "sad":
                if on_bar:
                    put(_pad([NOTE(n) for n in ch], beat * 4, 0.035), t, sec)
                    put(piano(NOTE(bass - 12), beat * 4, 0.11), t, sec)
                mel = [ch[2] + 12, ch[1] + 12, ch[0] + 12, ch[1] + 12]
                if k % 2 == 0:
                    put(piano(NOTE(mel[(k // 2) % 4]), beat * 2.5, 0.07), t, sec)
            elif style == "night":
                if on_bar:
                    put(_pad([NOTE(n - 12) for n in ch], beat * 4, 0.04), t, sec)
                put(celesta(NOTE((ch + [ch[0] + 12])[k % 4] + 12), 1.5, 0.05), t, sec)
                put(celesta(NOTE((ch + [ch[0] + 12])[(k + 2) % 4] + 24), 1.2, 0.025), t + beat / 2, sec)
            elif style == "sneak":
                walk = [bass - 12, bass - 9, bass - 7, bass - 5]
                put(_pluck(NOTE(walk[k % 4]), beat * 0.5, 0.2, 1.2), t, sec)
                put(click(0.12), t + beat / 2, sec)
                if k % 4 == 3:
                    put(celesta(NOTE(ch[2] + 12), 0.8, 0.04), t + beat / 2, sec)
            elif style == "play":
                if k % 2 == 0:
                    put(_pluck(NOTE(bass - 12 + (7 if k % 4 == 2 else 0)), beat, 0.16, 1.5), t, sec)
                    put(_kick(0.3), t, sec)
                else:
                    for j, n in enumerate(ch):
                        put(_pluck(NOTE(n), beat * 0.6, 0.05), t + j * 0.012, sec)
                put(_hat(0.04), t + beat / 2, sec)
            elif style == "drama":
                if on_bar:
                    put(taiko(0.5, 45), t, sec)
                    n = int(SR * beat * 4)
                    tt = np.arange(n) / SR
                    trem = (0.5 + 0.5 * np.sin(2 * np.pi * 12 * tt)) * env_adsr(n, 0.3, 0.3)
                    put((sum(np.sin(2 * np.pi * NOTE(x) * tt) for x in [bass - 12] + ch) / 4 * trem * 0.11).astype(np.float32), t, sec)
            t += beat
            k += 1
        # огибающая секции: короткий вход, плавный выход
        a, b = int(t0 * SR), int(t1 * SR)
        fi = int(0.25 * SR)
        fo = int(0.6 * SR)
        sec[:a] = 0
        sec[a:a + fi] *= np.linspace(0, 1, min(fi, len(sec[a:a + fi])))
        tail = sec[b:b + fo]
        sec[b:b + len(tail)] *= np.linspace(1, 0, len(tail))
        sec[b + fo:] = 0
        out += sec
    # реверб — немного «зала»
    from scipy.signal import fftconvolve
    n = int(SR * 1.6)
    ir = RS.randn(n) * np.exp(-np.arange(n) / SR * 4.0) * 0.02
    ir[0] = 1.0
    wet = fftconvolve(out, ir)[:len(out)].astype(np.float32)
    return wet


# ------------------------------------------------------------ шумы
def hum(dur=2.0, f0=70, f1=140, vol=0.25):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = np.linspace(f0, f1, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    w = sum(np.sin(k * ph) / k for k in range(1, 7))
    noise = np.convolve(RS.randn(n), np.ones(6) / 6, mode="same") * 0.5
    return ((w * 0.5 + noise * 0.4) * env_adsr(n, 0.3, 0.3) * vol).astype(np.float32)


def gulp():
    return np.concatenate([tone_sweep(300, 120, 0.18, 0.3), np.zeros(int(SR * 0.08), np.float32), tone_sweep(280, 110, 0.18, 0.3)])


def hiccup():
    n = int(SR * 0.22)
    t = np.arange(n) / SR
    f = 500 + 900 * (t / 0.22)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) + RS.randn(n) * np.exp(-t * 30) * 0.3
    return (s * 0.45).astype(np.float32)


def boing(dur=0.7):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 180 + 500 * t / dur + 60 * np.sin(2 * np.pi * 18 * t)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3) * 0.3).astype(np.float32)


def plop():
    return (tone_sweep(420, 140, 0.14, 0.35) + 0).astype(np.float32)


def thud(vol=0.7):
    n = int(SR * 0.4)
    t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * (60 + 50 * np.exp(-t * 30)) * t) * np.exp(-t * 10) + RS.randn(n) * np.exp(-t * 35) * 0.3) * vol).astype(np.float32)


def squeak(n_=4, gap=0.18):
    out = np.zeros(int(SR * (n_ * gap + 0.3)), np.float32)
    for i in range(n_):
        c = tone_sweep(1800 + 300 * (i % 2), 2500 + 200 * (i % 2), 0.12, 0.12)
        st = int(SR * i * gap)
        out[st:st + len(c)] += c
    return out


def beeps_happy():
    notes = [(1568, 0.1), (2093, 0.1), (2637, 0.18), (3136, 0.3)]
    out = []
    for f, d in notes:
        out.append(tone_sweep(f, f, d, 0.12))
        out.append(np.zeros(int(SR * 0.03), np.float32))
    return np.concatenate(out)


def beep_angry():
    return np.concatenate([tone_sweep(880, 440, 0.25, 0.14), np.zeros(int(SR * 0.05), np.float32), tone_sweep(880, 330, 0.35, 0.14)])


def truck(dur=3.0, vol=0.3):
    n = int(SR * dur)
    t = np.arange(n) / SR
    eng = np.sin(2 * np.pi * 45 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) + np.convolve(RS.randn(n), np.ones(30) / 30, mode="same") * 2
    s = eng * env_adsr(n, 0.8, 1.0) * 0.5
    for k in range(int(dur / 0.6)):  # пик-пик заднего хода
        st = int(SR * (0.3 + k * 0.6))
        b = tone_sweep(1200, 1200, 0.25, 0.25)
        s[st:st + len(b)] += b[:max(0, n - st)]
    return (s * vol).astype(np.float32)


def wind(dur=2.5, vol=0.2):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.convolve(RS.randn(n), np.ones(40) / 40, mode="same") * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t))
    return (s * 3 * env_adsr(n, 0.5, 0.6) * vol).astype(np.float32)


def rattle(dur=0.8):
    out = np.zeros(int(SR * dur), np.float32)
    for i in range(int(dur / 0.07)):
        st = int(SR * i * 0.07)
        L = int(SR * 0.05)
        t = np.arange(L) / SR
        c = (np.sin(2 * np.pi * 3100 * t) + np.sin(2 * np.pi * 4700 * t)) * np.exp(-t * 70) * 0.12
        out[st:st + L] += c[:len(out) - st]
    return out


def chomp(n_=3):
    out = np.zeros(int(SR * (n_ * 0.25 + 0.2)), np.float32)
    for i in range(n_):
        L = int(SR * 0.15)
        t = np.arange(L) / SR
        c = RS.randn(L) * np.exp(-t * 25) * 0.4 + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 20) * 0.4
        st = int(SR * i * 0.25)
        out[st:st + L] += c
    return out


def rustle(dur=0.8):
    n = int(SR * dur)
    s = RS.randn(n) * (RS.rand(n) > 0.7) * 0.25
    return (np.convolve(s, np.ones(3) / 3, mode="same") * env_adsr(n, 0.05, 0.2)).astype(np.float32)


def boom(vol=0.8):
    n = int(SR * 2.5)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * (40 + 40 * np.exp(-t * 8)) * t) * np.exp(-t * 2.2) + RS.randn(n) * np.exp(-t * 6) * 0.25
    return (s * vol).astype(np.float32)


def sparkle_snd():
    out = np.zeros(int(SR * 1.2), np.float32)
    for i, n in enumerate((84, 88, 91, 96, 100)):
        c = celesta(NOTE(n), 0.8, 0.07)
        st = int(SR * i * 0.07)
        out[st:st + len(c)] += c[:len(out) - st]
    return out


def tiptoe(n_=6, gap=0.33):
    out = np.zeros(int(SR * (n_ * gap + 0.2)), np.float32)
    for i in range(n_):
        c = tone_sweep(1300 if i % 2 else 1100, 900, 0.06, 0.12)
        st = int(SR * i * gap)
        out[st:st + len(c)] += c
    return out


def hops(n_=6, gap=0.3):
    out = np.zeros(int(SR * (n_ * gap + 0.2)), np.float32)
    for i in range(n_):
        c = tone_sweep(500, 260, 0.08, 0.18)
        st = int(SR * i * gap)
        out[st:st + len(c)] += c
    return out


def typewriter(n_=8, gap=0.11):
    out = np.zeros(int(SR * (n_ * gap + 0.2)), np.float32)
    for i in range(n_):
        c = click(0.3)
        st = int(SR * i * gap)
        out[st:st + len(c)] += c
    return out


def magic_choir(dur=2.5):
    return choir([NOTE(n) for n in (60, 64, 67, 72)], dur, 0.12)
