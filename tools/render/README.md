# How the scenes were made

You need this only to make a new scene or change an old one. The trainer itself works without it.

A scene is a real place with scanned things in front. The place is a panorama from Poly Haven, the things are 3D scans, and Blender lights them with the same panorama, so they belong together. Every layer is rendered with its distances. That is what lets the trainer blur, focus and shift each part like a lens does.

These are the working scripts of the original pictures, tidied so that they can be read. They are dense, and they expect that you know Blender a little.

| File | What it does |
|---|---|
| `kit.py` | Blender basics: materials, shapes, output with distances |
| `ph.py` | fetches panoramas, models and scans into the working folder |
| `pano.py` | an exact camera view out of a panorama |
| `depth.py` | estimates distances in a panorama view |
| `scenes.py` | one function for each scene: what stands where, and which tiles are rendered |
| `tabletop.py` | the product studio: a black camera, a gold watch and a glass bottle, with every light alone |
| `husky.py` | takes the husky off the disc he was scanned on |
| `fur.py` | grows strands of fur on a scanned animal, in the colours of the scan, and leaves eyes, nose and tongue bare |
| `cyclist.py` | takes the cyclist off his street, and his wheels out of the bike |
| `harbour.py` | makes the harbour's water: takes the lamps' streaks and rays out of the panorama, and tilts its mirror image with computed ripples |
| `falls.py` | makes the waterfall's water: strands and drops that move along a hand-drawn flow, and waves on the pool |
| `butterfly.py` | takes the butterfly off its pin, folds its wings, and lights scans and grass so that the sun shines through them |
| `theater.py` | puts the stage into the dark, lights it with a spot, and builds the chair, the ukulele and the microphone on it |
| `draw.py`, `drawn.json` | an image model draws Tibu at home and the table in the night street into a view of the empty place, and what it was asked |
| `belly.py` | mends the first picture of Tibu |
| `drawn.py` | cuts the drawn things out, takes the tone curve back and gives them distances |
| `skyline.py` | cuts the land off a night sky, and takes satellites and grain out between the stars |
| `pictures.py` | reads renders, applies the tone curve, writes WebP |
| `pack.py` | joins a scene's renders into one pack |
| `pack_tabletop.py` | joins the pictures of the product studio, and measures what every light does there |
| `pack_sets.py` | the small sets: portrait walk, lamp, times of day, gull, framing game |
| `to_assets.py` | writes a pack into `src/assets/` |

## What you need

- Python 3.13 with `pip install bpy numpy opencv-python-headless onnxruntime pillow OpenEXR`. The last scenes were made with bpy 5.3.1, numpy 2.5, OpenCV 5.1 and onnxruntime 1.32.
- A working folder, given as `TRAINER_RENDER`. It is not part of the repository, because it grows to several gigabytes:

```
ph/h/<name>_2k.hdr, <name>_16k.hdr    panoramas from polyhaven.com, some in 24k
ph/m/                                 models from polyhaven.com
obj/g/<first 8 letters of the id>.glb models from Sketchfab, for example obj/g/dddedb7d.glb
depth/model.onnx                      Depth Anything V2 Small
bear.png                              the bear's texture without the lettering
klein/                                FLUX.2 [klein] 4B, only for new drawn pictures
biref-any/onnx/model.onnx             the general BiRefNet, which cuts animals and things out
people/                               the drawn pictures
rs/<scene>/                           what Blender rendered, with distances
packs/, th/                           what pack.py makes of it
```

`ph.py` fills the first three. Models and textures from Poly Haven also come by themselves when a scene asks for them. The depth model is `onnx/model.onnx` of `onnx-community/depth-anything-v2-small` on Hugging Face.

```bash
python tools/render/ph.py hdri snowy_forest_path_01
python tools/render/ph.py scan dddedb7d4fd7498fb5bd918ce911f478
```

`ph.py scan` takes the copy of a model from Objaverse, and there every texture is shrunk to 1024 pixels. That is enough for a thing on a table. An animal or a person looks out of focus with it, however sharp the photo is: download the original from its Sketchfab page (GLB, 4K, needs a free account) and put it in `obj/g/` under the same name. The husky in the snow, Ella, gull, owl, raven and cyclist were made from the originals. 8K shows nothing more at the sizes used here.

Leave out people close up: a scan of a person looks like wax. A sculpture has a face too, and it can be as sharp as the lens.

Tibu at home and the lantern in the night street are drawn, because the scan looked like a painted figure in a room, and the old lantern gave no light. An image model with a free licence (FLUX.2 [klein] 4B, Apache 2.0) draws them into a picture of the empty place, and `drawn.py` cuts them out. The order is `scenes.py pet bg near`, `draw.py tibu tibu-ball`, `belly.py`, `draw.py`, `scenes.py pet ball dog`, and `scenes.py night bg`, `draw.py`, `scenes.py night lantern`. The models are `black-forest-labs/FLUX.2-klein-4B` and `onnx-community/BiRefNet-ONNX` on Hugging Face. The first needs `pip install torch diffusers transformers accelerate`.

All names and links are in [CREDITS.md](../../CREDITS.md). Check the licence before you use another model: it must allow changes and sharing.

## Making a scene

```bash
export TRAINER_RENDER=~/trainer-render
Q=.4 python tools/render/scenes.py pet dog
python tools/render/scenes.py pet
python tools/render/pack.py pet        # or pet:dog, to renew only the layer dog
python tools/render/to_assets.py pet
```

`Q=.4` gives a small preview, `THREADS=2` leaves room for other work. Naming a layer renders only that one. A full scene takes 5 to 15 minutes on a normal computer without a graphics card.

The breakfast table is made differently, because people move its lamp: `scenes.py breakfast` renders every light alone, and `pack.py breakfast` prints the table for `src/content/lamp-light.js`: how bright every mix is, how much of each picture it takes, and what it does to crust, honey and bread. Sixteen pictures at `SPP=40` take about 15 minutes.

The product studio works the same way with 17 lights: `tabletop.py perfume`, then `pack_tabletop.py blackcam goldwatch perfume` and `to_assets.py`. A second lamp needs no pictures of its own, because it uses those of the first. So that every mix can be judged, `pack_tabletop.py` measures about 200 places in each picture, and the trainer adds them up. All three scenes take about an hour at `SPP=36`. What to know:

- Lamps are hidden from the camera, but metal, glass and acrylic mirror them. Give the lamp a hood (`spread`), or one from behind also lights the backdrop.
- Glass inside glass needs the ratio of the two: the liquid has 1.33 / 1.5, the air above it 1 / 1.5.
- Light that glass bends and gathers is only noise in so few samples. `clear()` lets lamps shine through as through coloured film instead.

The size printed at the end is that of the text pack. The files in `src/assets/scenes/` are a quarter smaller, and they should stay below 700 KB. When there is room, raise `q` (the place) and `close` (the close tiles in front) in `P` (`pack.py`): snow and sky lose their fine structure first.

What cost time to find out:

- A scan is a smooth skin with a picture of fur on it. `furry()` in `scenes.py` grows 2 million real strands on it, for each pose anew. Mark the eyes by a point of the mesh (`eyes`), or hair grows over them.
- `pack.py pet:dog` renews one layer and leaves all other files as they are. The layer keeps the brightness it had, so the meter, briefs and saved photos stay right.
- Create the shadow catcher after importing models, and give each moving thing its own shadow in its own layer. Otherwise the shadow stays behind when the thing moves.
- Many scans are "unlit": light passes through them and they throw no shadow. `solid()` in `kit.py` is the cure.
- An animal without a shadow under its paws floats. Ella's scan leans by 25 degrees, so `level()` sets her upright first. Then the lowest points of the mesh go on the ground, not the corners of the box around it: after a turn those lie deeper.
- `husky.py` leaves the scan's own light on the side that the camera sees. That is wrong outdoors: `lit=True` gives him real fur that takes the light of the place.
- Estimated distances are only relative. `back()` in `scenes.py` sets them to metres with the height of the camera above the ground. When the ground is level up to the horizon, name a strip of it as `lane`: then the far distances are right too, not only the near ones.
- A long street needs more than that: with `rows`, every row of the picture gets the distance of the ground in it, and houses at its far end stay 80 m away.
- The camera of a panorama stood at about 1.6 m, but a smaller height in `back()` and `onplane()` works as well: everything becomes nearer by the same factor, and nobody can see that. This is how the camera comes down to the eyes of a dog.
- Wheels are a layer of their own, drawn below the rider. The simulator turns them by `wheels` in `src/content/scenes.js`, whose numbers `bike()` prints as `WHEEL`. Render them without the bike: the shadow of a brake would turn with the tyre.
- A subject that crosses the picture needs level ground, a road that runs straight across, and a `shadow` layer that rides along.
- A panorama taken at night is a long exposure itself: its water is already smooth, and its lamps have rays. `harbour.py` therefore keeps the smooth water as the place and computes the short exposure as a layer above it. The scene names that layer as `water`, with a sharp instant as pose 0 and about 1/3 s as pose 1.
- Straight walls need a level camera. `pano.view` then shows more sky by moving the crop up, not by tilting (`rise` in `scenes.py`).
- One tripod at several hours needs panoramas that were taken from one point. Those of a series are turned against each other: `HOURS` in `scenes.py` holds the angles, found by comparing the hills.
- Each panorama has a brightness scale of its own, so a flame that shall look the same needs another strength in each (`GLOW`).
- Some scans have glass that lets no light through. `camp()` gives the lantern new glass.
- An even sky shows the steps of 8 bits as lines. `grain` in `P` hides them.
- A panorama in 24k needs about 8 GB of free memory to read. It is sharp up to about 85 mm.
- The waterfall works the same way in daylight. Its panorama was exposed for about a second, so it is the silk. `falls.py` computes one instant, 1/60 s and 1/8 s. Each keeps the average brightness of the silk, or the water would change its brightness with the time.
- Dark rocks around white water make the meter too bright, not too dark like snow. Measure `bias` in the app with a neutral photo before you write a brief.
- To let something sink into snow, sand or grass, put it a little below an uneven shadow catcher (`drift()`).
- When a scene has a pose that looks at the camera, it is the third. "Wait for the look" in the photo of the day counts on that.
- Someone who walks needs about eight poses for two steps, each at its true place on the ground. The trainer can repeat them further on: a scene in `living-scenes.js` that sets `c.ms` makes them larger as they come nearer. Set the frames per second before you load an animation, or its frames move.
- Against a black background every faint pixel at an outline shows. `clear` in `P` removes them, and what is left packs tighter and sharper.
- A close-up is built in life size too: the butterfly is 18 mm long and 35 cm away. One zoom of 10 then stands for life size on the sensor, and `macro` in `scenes.js` says how large the whole picture shows things.
- Wings and petals look like plastic until light shines through them. `lit()` in `butterfly.py` mixes a little of that into every scan.
- The grass and flowers of Poly Haven arrive without their cut-out: `tuft()` puts the Alpha picture back. Without it every blade is a black strip.
- A thing that reaches through the focus is a problem close up: where a near petal ends in front of a far one, the distances between them pass through the focus and draw a thin sharp line. So the thistle has two close layers, one behind the butterfly (`flower`) and one before it (`front`). A few such lines are left at 1:1 and f/2.8.
- In the whole picture the butterfly is tiny, so the small picture of `bloom` is a photo from the Studio at about 1:4. Save it as `th/bloom.png` before `pack_sets.py thumbs`.
- An image model keeps the light, the camera and even the paintings of the place that it is given. So start from a view of the real place, not from words alone, and take only the animal or the thing from the answer.
- Draw an animal small first, as it stands in the place. Then enlarge the face and ask for the same picture, sharp. New looks come from the sharp face, so it stays one animal.
- The model draws a thing as large as the picture lets it, and changes the ground around it. Both do no harm: `drawn.put()` makes the cut-out smaller and sets it on the real ground. Measure the size against the ground: a table is 70 cm high.
- Take the light of a drawn lamp from its place, not from the drawn picture. `candle()` shines on the panorama with the distances of the picture, and the table top throws its shadow. So the wall keeps every brick.
- Look at an animal between its hind legs before you go on.
- Never draw a real person this way, and do not ask for anyone's likeness.
- A dark stage begins as an evenly lit panorama. `relight()` divides its own light out and puts the lamps of the show in, with the shadows of the things on the stage, although the things are a layer of their own.
- Models from Poly Haven need their 4K textures (`ph3(name, '4k')`) when a long lens can fill the frame with them.
