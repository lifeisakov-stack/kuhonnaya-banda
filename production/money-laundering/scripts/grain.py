# film-grain tiles for the PostFX layer: public/fx/grain0..5.png
import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(3)
for i in range(6):
    n = rng.normal(128, 38, (540, 960)).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(n, 'L').filter(ImageFilter.GaussianBlur(0.6)).resize((1920, 1080), Image.NEAREST)
    im.save(f'public/fx/grain{i}.png', optimize=True)
print('grain ok')
