# paints every sprite on its full 2048x1152 canvas (keeps geometry mapping), alpha from the vector render
import sys, os, torch
from PIL import Image, ImageFilter
from diffusers import LatentConsistencyModelImg2ImgPipeline
torch.set_num_threads(4)
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
pipe = LatentConsistencyModelImg2ImgPipeline.from_pretrained("SimianLuo/LCM_Dreamshaper_v7", torch_dtype=torch.float32, safety_checker=None)
pipe.set_progress_bar_config(disable=True)
Q = "highly detailed realistic digital painting, cinematic underwater nature documentary lighting, sharp focus"
P = {
 "shark": f"photorealistic great white shark, detailed wet skin texture, subtle scars, grey back and white belly, {Q}",
 "shark_open": f"photorealistic great white shark with open jaws and rows of sharp white teeth, detailed skin texture, {Q}",
 "orca_tall": f"photorealistic killer whale orca, glossy black skin with white patches, tall dorsal fin, {Q}",
 "orca_female": f"photorealistic killer whale orca, glossy black skin with white patches, {Q}",
 "orca_port": f"photorealistic male killer whale orca with collapsed bent dorsal fin, glossy black skin, white patches, {Q}",
 "orca_starboard": f"photorealistic male killer whale orca with collapsed bent dorsal fin, glossy black skin, white patches, {Q}",
 "orca_open_female": f"photorealistic killer whale orca with open mouth, glossy black skin, white patches, {Q}",
 "orca_open_starboard": f"photorealistic killer whale orca with open mouth and bent dorsal fin, glossy black skin, {Q}",
 "seal": f"photorealistic cape fur seal swimming, brown wet fur, whiskers, {Q}",
}
ST = {"shark": 0.5, "shark_open": 0.5, "seal": 0.5}
for k in sys.argv[3:] or P.keys():
    im = Image.open(f"{src}/{k}.png").convert("RGBA")
    alpha = im.split()[3]
    bg = Image.new("RGBA", im.size, (38, 88, 108, 255)); bg.alpha_composite(im)
    init = bg.convert("RGB").resize((1536, 864), Image.LANCZOS)
    g = torch.Generator().manual_seed(11)
    res = pipe(prompt=P[k], image=init, strength=ST.get(k, 0.45), num_inference_steps=8, guidance_scale=7.0, generator=g).images[0]
    res = res.resize(im.size, Image.LANCZOS).convert("RGBA")
    res.putalpha(alpha.filter(ImageFilter.GaussianBlur(1.0)))
    res.save(f"{dst}/{k}.png", optimize=True)
    print("painted", k, flush=True)
