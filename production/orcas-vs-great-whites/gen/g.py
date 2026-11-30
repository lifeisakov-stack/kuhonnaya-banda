import sys, time, torch
from diffusers import DiffusionPipeline
torch.set_num_threads(4)
pipe = DiffusionPipeline.from_pretrained("SimianLuo/LCM_Dreamshaper_v7", torch_dtype=torch.float32, safety_checker=None)
pipe.set_progress_bar_config(disable=True)
jobs = [l.split("|",3) for l in open(sys.argv[1]).read().strip().splitlines()]
for name, w, h, prompt in jobs:
    t=time.time()
    for k in range(int(sys.argv[2]) if len(sys.argv)>2 else 1):
        g=torch.Generator().manual_seed(1234+k)
        im = pipe(prompt=prompt, num_inference_steps=6, guidance_scale=8.0, width=int(w), height=int(h), generator=g).images[0]
        im.save(f"{name}_{k}.png")
    print(name, round(time.time()-t,1), flush=True)
