"""Fetches panoramas, models and textures from Poly Haven, and scans from Objaverse, into the working folder. What is already there stays.
python ph.py hdri <name>        the panorama in 2k (light) and 16k (picture)
python ph.py hdri24 <name>      the same with the picture in 24k, for places that are seen through a long lens
python ph.py model <name>       a Poly Haven model
python ph.py scan <id>          a Sketchfab model by its id, with its textures shrunk to 1024: for a subject get the original, see README.md. It prints the licence: read the model's own page as well"""

import gzip
import json
import os
import shutil
import sys
import urllib.request

S = os.environ.get('TRAINER_RENDER', os.path.abspath('render-work'))
API = 'https://api.polyhaven.com/'
OBJAVERSE = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'


def get(url, path):
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        ask = urllib.request.Request(url, headers={'User-Agent': 'scene-tools/1.0'})
        with urllib.request.urlopen(ask) as answer, open(path + '.part', 'wb') as f:
            shutil.copyfileobj(answer, f)
        os.rename(path + '.part', path)
    return path


def info(i):
    return json.load(open(get(API + 'info/' + i, f'{S}/ph/info/{i}.json')))


def files(i):
    return json.load(open(get(API + 'files/' + i, f'{S}/ph/files/{i}.json')))


def hdri(i, big='16k'):
    f = files(i)['hdri']
    return [get(f[r]['hdr']['url'], f'{S}/ph/h/{i}_{r}.hdr') for r in ('2k', big)]


def hdri24(i):
    return hdri(i, '24k')


def model(i, r='2k'):
    g = files(i)['gltf'][r]['gltf']
    folder = f'{S}/ph/m/{i}/'
    for name, x in g['include'].items():
        path = os.path.normpath(folder + name)
        assert path.startswith(os.path.normpath(folder)), name
        get(x['url'], path)
    return get(g['url'], f'{folder}{i}.gltf')


def tex(i, r='2k'):
    """the pictures of a surface: {'Diffuse': path, 'Rough': path, 'nor_gl': path …}"""
    return {k: get(v[r]['jpg']['url'], f'{S}/ph/t/{i}/{k}_{r}.jpg') for k, v in files(i).items() if r in v and 'jpg' in v[r]}


def scan(uid):
    paths = json.load(gzip.open(get(OBJAVERSE + 'object-paths.json.gz', S + '/obj/paths.json.gz')))
    part = paths[uid].split('/')[1]
    about = json.load(gzip.open(get(f'{OBJAVERSE}metadata/{part}.json.gz', f'{S}/obj/md/{part}.json.gz')))[uid]
    print(about['name'], 'by', about['user']['displayName'], 'licence', about['license'], about['viewerUrl'])
    return get(OBJAVERSE + paths[uid], f'{S}/obj/g/{uid[:8]}.glb')


if __name__ == '__main__':
    for name in sys.argv[2:]:
        if sys.argv[1] != 'scan':
            print(name, 'by', ', '.join(info(name)['authors']))
        print(globals()[sys.argv[1]](name))
