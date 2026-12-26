"""Draws the people of people.json with FLUX.2 [klein] 4B, on this computer. python people-draw.py vera-close ...   Without a name: everything that is not there yet.
Each picture starts from another one (from): a view of the empty place, or a person drawn before. enlarge: only this part of it (left, top, zoom). paste: first put a close picture into the whole one, so that both show the same face.
Needs torch, diffusers, transformers and accelerate, 15 GB of memory, and 5 to 10 minutes for a picture without a graphics card."""

import gc
import json
import os
import sys
from pathlib import Path

import torch
from diffusers import Flux2KleinPipeline
from PIL import Image

S = Path(os.environ.get('TRAINER_RENDER', 'render-work'))
MODEL = str(S / 'klein')
DRAWN = S / 'people'


def start_picture(job):
    im = Image.open(DRAWN / f"{job['from']}.png").convert('RGB')
    w, h = im.size
    if 'enlarge' in job:
        x, y, zoom = job['enlarge']
        im = im.crop((round(x * w), round(y * h), round((x + 1 / zoom) * w), round((y + 1 / zoom) * h)))
    if 'paste' in job:
        name, x, y, zoom = job['paste']
        close = Image.open(DRAWN / f'{name}.png').convert('RGB')
        im.paste(close.resize((round(w / zoom), round(h / zoom)), Image.LANCZOS), (round(x * w), round(y * h)))
    return im.resize(job['size'], Image.LANCZOS)


def main():
    jobs = json.loads((Path(__file__).parent / 'people.json').read_text(encoding='utf8'))
    todo = {k: v for k, v in jobs.items() if (k in sys.argv[1:] if sys.argv[1:] else not (DRAWN / f'{k}.png').exists())}
    torch.set_num_threads(os.cpu_count())
    # reading the words and drawing need the memory one after the other
    pipe = Flux2KleinPipeline.from_pretrained(MODEL, transformer=None, vae=None, torch_dtype=torch.bfloat16)
    with torch.inference_mode():
        asked = {k: pipe.encode_prompt(prompt=v['ask'])[0] for k, v in todo.items()}
    del pipe
    gc.collect()
    pipe = Flux2KleinPipeline.from_pretrained(MODEL, text_encoder=None, tokenizer=None, torch_dtype=torch.bfloat16)
    for k, v in todo.items():
        w, h = v['size']
        seed = torch.Generator().manual_seed(v['seed'])
        out = pipe(prompt_embeds=asked[k], image=[start_picture(v)], width=w, height=h, num_inference_steps=4, guidance_scale=1.0, generator=seed)
        out.images[0].save(DRAWN / f'{k}.png')
        print(k, flush=True)


if __name__ == '__main__':
    main()
