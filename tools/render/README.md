# How the scenes were made

You need this only to make a new scene or change an old one. The trainer itself works without it.

A scene is a real place with scanned things in front. The place is a panorama from Poly Haven, the things are 3D scans, and Blender lights them with the same panorama, so they belong together. Every layer is rendered with its distances. That is what lets the trainer blur, focus and shift each part like a lens does.

These are the working scripts of the original pictures, tidied so that they can be read. They are dense, and they expect that you know Blender a little.

| File | What it does |
|---|---|
| `kit.py` | Blender basics: materials, shapes, output with distances |
| `pano.py` | an exact camera view out of a panorama |
| `depth.py` | estimates distances in a panorama view |
| `scenes.py` | one function for each scene: what stands where, and which tiles are rendered |
| `husky.py` | takes the husky off the disc he was scanned on |
| `pictures.py` | reads renders, applies the tone curve, writes WebP |
| `pack.py` | joins a scene's renders into one pack |
| `pack_sets.py` | the small sets: portrait walk, lamp, times of day, gull, framing game |
| `to_assets.py` | writes a pack into `src/assets/` |

## What you need

- Python 3.13 with `pip install bpy numpy opencv-python-headless onnxruntime pillow OpenEXR`.
- A working folder, given as `TRAINER_RENDER`. It is not part of the repository, because it grows to several gigabytes:

```
ph/h/<name>_2k.hdr, <name>_16k.hdr    panoramas from polyhaven.com
ph/m/                                 models from polyhaven.com
obj/g/<first 8 letters of the id>.glb models from Sketchfab, for example obj/g/dddedb7d.glb
depth/model.onnx                      Depth Anything V2 Small
bear.png                              the bear's texture without the lettering
```

All names and links are in [CREDITS.md](../../CREDITS.md). Check the licence before you use another model: it must allow changes and sharing.

## Making a scene

```bash
export TRAINER_RENDER=~/trainer-render
Q=.4 python tools/render/scenes.py pet dog
python tools/render/scenes.py pet
python tools/render/pack.py pet
python tools/render/to_assets.py pet
```

`Q=.4` gives a small preview. Naming a layer renders only that one. A full scene takes 5 to 15 minutes on a normal computer without a graphics card.

Three things that cost time to find out:

- Create the shadow catcher after importing models, and give each moving thing its own shadow in its own layer. Otherwise the shadow stays behind when the thing moves.
- Many scans are "unlit": light passes through them and they throw no shadow. `husky.py` shows the cure.
- Estimated distances are only relative. `back()` in `scenes.py` sets them to metres with the height of the camera above the ground.
