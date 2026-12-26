"""Turns the packs written by pack.py and pack_sets.py into the files of the trainer.

python to_assets.py pet            one scene
python to_assets.py series pano    sets of pictures
"""

import base64
import json
import os
import re
import sys
from pathlib import Path

PACKS = Path(os.environ.get('TRAINER_RENDER', 'render-work')) / 'packs'
ASSETS = Path(__file__).resolve().parents[2] / 'src/assets'
SETS = ('series', 'sprites', 'pano', 'thumbs')


def read(name):
    text = (PACKS / f'{name}.js').read_text(encoding='utf8')
    start = re.search(r'\{(?=")', text).start()
    return json.loads(text[start : text.rindex('}') + 1])


def save(path, uri):
    assert uri.startswith('data:image/webp;base64,'), path
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(base64.b64decode(uri.split(',', 1)[1]))
    return path.name


def write_scene(name):
    scene = read(name)
    folder = ASSETS / 'scenes' / name
    for layer in scene['layers']:
        poses = layer['p']
        for i, pose in enumerate(poses):
            for k, tile in enumerate(pose):
                stem = layer['n'] + (f'-pose{i + 1}' if len(poses) > 1 else '') + (f'-close{k}' if k else '')
                tile['c'] = save(folder / f'{stem}.webp', tile['c'])
                if tile.get('d'):
                    tile['d'] = save(folder / f'{stem}-depth.webp', tile['d'])
    for key in ('mid', 'long'):  # the smoothed water of the sea
        if scene.get(key):
            scene[key] = save(folder / f'water-{key}.webp', scene[key])
    if scene.get('lamps'):  # each light of a lamp that people place, alone
        names = [f'lamp-{place}-{size}.webp' for place in range(8) for size in ('small', 'large')] + ['backdrop.webp']
        scene['lamps'] = [save(folder / n, x) for n, x in zip(names, scene['lamps'])]
    (folder / 'scene.json').write_text(json.dumps(scene) + '\n', encoding='utf8')


for name in sys.argv[1:]:
    if name in SETS:
        for key, uri in read(name).items():
            save(ASSETS / 'pictures' / name / f'{key}.webp', uri)
    else:
        write_scene(name)
    print('written:', name)
