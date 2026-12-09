# Вырезает героев из листов персонажей (refs/*.png) в прозрачные PNG (sprites/).
import json, numpy as np
from PIL import Image
from scipy import ndimage as nd

# (x0, y0, x1, y1) на листе 1376x768
BOX = {
 "alina": {"front": (60, 150, 315, 705), "side": (410, 150, 660, 705), "back": (680, 150, 890, 705),
           "e_scared": (933, 160, 1134, 300), "e_confused": (1134, 160, 1335, 300), "e_happy": (933, 345, 1134, 495),
           "e_annoyed": (1134, 345, 1335, 495), "e_surprised": (933, 555, 1134, 700), "e_laughing": (1134, 555, 1335, 700)},
 "amani": {"front": (30, 145, 305, 705), "side": (360, 145, 605, 705), "back": (615, 145, 915, 705),
           "e_serious": (955, 170, 1120, 330), "e_suspicious": (1155, 170, 1320, 330), "e_smirk": (955, 360, 1120, 505),
           "e_surprised": (1155, 360, 1320, 505), "e_shy": (955, 540, 1120, 695), "e_laughing": (1155, 540, 1320, 695)},
 "kito": {"front": (60, 170, 305, 705), "side": (365, 170, 565, 705), "back": (615, 170, 835, 705),
          "e_grinning": (905, 150, 1095, 305), "e_mischievous": (1115, 150, 1320, 305), "e_laughing": (905, 325, 1095, 495),
          "e_curious": (1115, 318, 1320, 495), "e_surprised": (905, 525, 1095, 700), "e_proud": (1115, 525, 1320, 700)},
 "neema": {"front": (110, 160, 340, 705), "side": (390, 160, 660, 705), "back": (685, 160, 935, 705),
           "e_smile": (985, 170, 1135, 325), "e_laughing": (1155, 170, 1325, 325), "e_strict": (985, 350, 1135, 510),
           "e_skeptical": (1155, 350, 1325, 510), "e_surprised": (985, 530, 1135, 695), "e_wink": (1155, 530, 1325, 695)},
 "douglas": {"front": (120, 135, 400, 705), "side": (430, 135, 690, 705), "back": (720, 135, 990, 705),
             "e_fake": (995, 135, 1175, 285), "e_smug": (1175, 135, 1350, 285), "e_angry": (995, 325, 1175, 470),
             "e_scheming": (1175, 325, 1350, 470), "e_shocked": (995, 515, 1175, 670), "e_sweat": (1175, 515, 1350, 670)},
}


def cut(im, box, name):
    full = np.asarray(im.convert("RGB")).astype(np.int16)
    corners = np.concatenate([full[:20, :20].reshape(-1, 3), full[:20, -20:].reshape(-1, 3), full[-20:, :20].reshape(-1, 3), full[-20:, -20:].reshape(-1, 3)])
    if name.split('_')[1] == 'e':
        box = (box[0], box[1] - 12, box[2], box[3])
    a = np.asarray(im.crop(box).convert("RGB")).astype(np.int16)
    h, w, _ = a.shape
    bg = np.median(corners, 0)
    d = np.abs(a - bg).sum(2)
    like = d < 40
    lab, n = nd.label(like)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    out_bg = np.isin(lab, list(border))
    fg = ~out_bg
    lab2, n2 = nd.label(fg)
    if n2 == 0:
        return None
    sizes = nd.sum(fg, lab2, range(1, n2 + 1))
    big = sizes.max()
    keep = [i + 1 for i, s in enumerate(sizes) if s >= max(900, big * 0.04)]
    mask = np.isin(lab2, keep)
    # закрытые «дырки» цвета фона (между ногами и т.п.) — тоже прозрачные
    holes = like & mask & (d < 14)
    hl, hn = nd.label(holes)
    if hn:
        hs = nd.sum(holes, hl, range(1, hn + 1))
        mask &= ~np.isin(hl, [i + 1 for i, s in enumerate(hs) if s > 600])
    mask = nd.binary_closing(mask, iterations=1)
    alpha = nd.gaussian_filter(mask.astype(np.float32), 0.6)
    if name.split('_')[1] == 'e':
        ys_, _ = np.where(mask); yb = ys_.max(); k = int((yb - ys_.min()) * 0.12)
        ramp = np.clip((yb - np.arange(alpha.shape[0])) / max(1, k), 0, 1)[:, None]
        alpha = alpha * ramp
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([a.astype(np.uint8), (alpha * 255).astype(np.uint8)])[y0:y1, x0:x1]
    Image.fromarray(rgba, "RGBA").save(f"sprites/{name}.png")
    return [int(x1 - x0), int(y1 - y0)]


if __name__ == "__main__":
    info = {}
    for hero, parts in BOX.items():
        im = Image.open(f"refs/{hero}.png")
        for part, box in parts.items():
            info[f"{hero}_{part}"] = cut(im, box, f"{hero}_{part}")
    json.dump(info, open("sprites/sizes.json", "w"), indent=1)
    print(info)
