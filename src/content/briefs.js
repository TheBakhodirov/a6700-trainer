/* Studio briefs: small assignments with checks. */

import { CHECKS, GOALS } from './goals.js';

/* Is everything around a named thing in the photo? sides: how far it reaches to the left, up, right and down, as parts of the whole picture. */
export const allOf =
  (key, [left, up, right, down], edge = 0) =>
  x => {
    const zoom = x.c.f / x.s.f0;
    const u = x.across(key);
    const v = x.down(key);
    return u - left * zoom > edge && u + right * zoom < 1 - edge && v - up * zoom > edge && v + down * zoom < 1 - edge;
  };

/* t title, s scene, d what somebody wants, cam the settings it starts with, k the checks.
   There are two hints, and one asks for them: i says what to think about, without a setting, and h says which settings solve it.
   b19, b30, b31, b42, b43 and b45 are gone with their scenes. People have stars saved under these ids, so never use them again. */
export const BRIEFS = [
  {
    id: 'b1',
    t: 'Glow',
    s: 'portrait',
    d: 'A magazine wants Ella bright against a melting background.',
    cam: { subj: 'ella', mode: 'A', N: 18 },
    k: [['Bright Ella', x => Math.abs(x.r.off) <= 1], ['f/2 or wider', x => x.r.N <= 6], ['Eye sharp', GOALS.at('eye')], CHECKS.steady],
    i: 'The meter sees a bright park, not Ella. What do you tell it? And what makes a background melt?',
    h: 'The bright park fools the meter, so Ella comes out dark. Open the aperture and dial exposure compensation to about +0.7.'
  },
  {
    id: 'b2',
    t: 'Mid-flight',
    s: 'fox',
    d: 'Every feather of the flying gull must be crisp.',
    cam: { mode: 'P', af: 'S', f: 105 },
    k: [['Movement frozen', GOALS.frozen], ['Eye sharp', GOALS.sharp], CHECKS.steady, CHECKS.bright],
    i: 'The gull moves across the photo and also changes its distance. One setting stops the first, another follows the second.',
    h: 'Two things: AF-C, because the gull keeps moving, and S mode at 1/1000 or faster.'
  },
  {
    id: 'b3',
    t: 'Quiet corner',
    s: 'cafe',
    d: 'The café wants a cosy handheld shot for its menu. No visible grain.',
    cam: { mode: 'A', N: 15 },
    k: [CHECKS.hand, CHECKS.focus, CHECKS.steady, ['ISO 1000 or lower', x => x.r.S <= 10], CHECKS.bright],
    i: 'Grain comes from a high ISO. Nothing moves here, so where else can the light come from?',
    h: 'Nothing here moves and SteadyShot helps you, so ISO can stay low. Start by opening the aperture.'
  },
  {
    id: 'b4',
    t: 'Glass sea',
    s: 'sea',
    d: 'A gallery print: water like frosted glass, posts like needles.',
    cam: { subj: 'posts', mode: 'A', N: 9 },
    k: [['8 seconds or longer', x => x.r.Tv >= 7.9], ['Posts sharp', GOALS.at('posts')], CHECKS.steady, CHECKS.bright],
    i: 'Waves turn to glass only with time. So the camera has to stand still, and most of the light has to go.',
    h: 'Under Lens, add the tripod and the 6-stop ND filter. Then use S mode at 8 seconds or longer.'
  },
  {
    id: 'b5',
    t: 'Red river',
    s: 'night',
    d: 'Unbroken trails of light down the street.',
    cam: { mode: 'A', N: 6 },
    k: [['10 seconds or longer', x => x.r.Tv >= 9.9], ['Street sharp', GOALS.sharp], CHECKS.steady, CHECKS.bright],
    i: 'A trail is as long as the time a car drives while the shutter is open. What holds the camera that long?',
    h: 'Tripod first. Then S mode at 10 seconds or longer: the camera closes the aperture to balance the time.'
  },
  {
    id: 'b6',
    t: 'Need for speed',
    s: 'fox',
    d: 'Show how fast the gull flies, in one frame: gull sharp, harbour streaked.',
    cam: { mode: 'S', T: 30, af: 'C' },
    k: [
      ['Panning', x => x.c.pan],
      ['Strong streaks behind', x => x.b.bgMotion > 0.05],
      ['Gull sharp', x => GOALS.frozen(x) && GOALS.sharp(x)],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'If the camera follows the gull, the gull stays sharp and everything else moves. How long should that take?',
    h: 'Under Lens, pan with the gull. Then slow the shutter to between 1/40 and 1/20.'
  },
  {
    id: 'b7',
    t: 'Teacup detail',
    s: 'cafe',
    d: 'The potter only cares about the cup. Everything else can go.',
    cam: { subj: 'cup', mode: 'A', N: 12, area: 'wide' },
    k: [['Cup sharp', GOALS.at('cup')], ['f/2 or wider', x => x.r.N <= 6], CHECKS.steady, CHECKS.bright],
    i: 'Focus decides what the photo is about, and the camera chose something else. What makes the rest go soft?',
    h: 'The camera likes the old camera better. Tap the cup in the picture to put the focus point there, then open the aperture.'
  },
  {
    id: 'b8',
    t: 'Everything matters',
    s: 'cafe',
    d: 'A catalogue shot with cup, camera and flowers all sharp, and a clean file.',
    cam: { subj: 'camera', mode: 'A', N: 3 },
    k: [
      ['Cup sharp', GOALS.at('cup', 1.3)],
      ['Old camera sharp', GOALS.at('camera', 1.3)],
      ['Flowers sharp', GOALS.at('flowers', 1.3)],
      ['ISO 200 or lower', x => x.r.S <= 3],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Three distances have to be sharp. Which one do you focus on, and what makes the sharp zone deeper? It will cost light.',
    h: 'Focus on the middle one, the old camera, and stay at 24 mm. Use A mode at f/16 and ISO 100. That takes seconds, so use the tripod.'
  },
  {
    id: 'b9',
    t: 'City mood',
    s: 'night',
    d: 'Handheld street photo that still feels like night.',
    cam: { mode: 'P' },
    k: [
      CHECKS.hand,
      CHECKS.focus,
      CHECKS.steady,
      ['Dark but readable', x => x.r.off <= 0 && x.r.off >= -2],
      ['ISO 6400 or lower', x => x.r.S <= 18]
    ],
    i: 'The meter does not know that it is night. How do you tell it?',
    h: 'The meter wants to turn night into day. Dial exposure compensation to about −1.'
  },
  {
    id: 'b10',
    t: 'Postcard',
    s: 'sea',
    d: 'A tourist board needs front-to-back sharpness and a warm sky.',
    cam: { subj: 'posts', mode: 'A', N: 6 },
    k: [
      ['f/8 to f/11', x => x.r.N >= 18 && x.r.N <= 21],
      ['ISO 100', x => x.r.S === 0],
      ['Posts and green marker sharp', x => x.at('posts') < 1 && x.at('light') < 1],
      CHECKS.steady,
      ['Warm white balance', x => x.c.wb >= 2],
      ['Sky kept', x => x.r.off <= 1 && x.r.off >= -2]
    ],
    i: 'Near and far have to be sharp, and the sky has to look like evening. One is a matter of aperture, the other of colour.',
    h: 'A mode at f/8 and ISO 100, zoomed out to 24 mm. Cloudy or Shade warms the picture. Use the tripod if the shutter gets slow.'
  },
  {
    id: 'b11',
    t: 'Long lens portrait',
    s: 'portrait',
    d: 'Tight framing, 85 mm or longer, handheld.',
    cam: { subj: 'ella', mode: 'A', N: 12, stab: false },
    k: [
      ['85 mm or longer', x => x.c.f >= 85],
      CHECKS.hand,
      ['Eye sharp', GOALS.at('eye')],
      CHECKS.steady,
      ['Bright Ella', x => Math.abs(x.r.off) <= 1]
    ],
    i: 'A long lens enlarges Ella, and the trembling of your hands as well. What calms it?',
    h: 'A long lens magnifies your shake as well. Turn SteadyShot on, and lift the brightness with a little compensation.'
  },
  {
    id: 'b12',
    t: 'Kit lens challenge',
    s: 'cafe',
    d: 'You only have the kit zoom. Make it work handheld.',
    cam: { mode: 'A', N: 15, lens: 'kit' },
    k: [
      ['Kit zoom', x => x.c.lens === 'kit'],
      CHECKS.hand,
      CHECKS.focus,
      CHECKS.steady,
      ['ISO 1600 or lower', x => x.r.S <= 12],
      CHECKS.bright
    ],
    i: 'A kit zoom lets in most light at one end of its range. Nothing moves, so how slow may the shutter be?',
    h: 'Stay at 24 mm, where this lens opens widest. Nothing moves, so use S mode at 1/15 and let SteadyShot hold the camera still.'
  },
  {
    id: 'b13',
    t: 'By hand',
    s: 'cafe',
    d: 'Focus by hand on the old camera with peaking.',
    cam: { subj: 'camera', mode: 'A', N: 3, af: 'M', mf: 0.4, peak: true },
    k: [
      ['Manual focus', x => x.c.af === 'M'],
      ['Old camera sharp', GOALS.at('camera')],
      ['f/2.8 or wider', x => x.r.N <= 9],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'The camera shows you what is sharp by drawing its edges. Watch where they are while you turn the ring.',
    h: 'Focus tab: turn the focus ring until the red outlines sit on the old camera, just under 0.9 m.'
  },
  {
    id: 'b14',
    t: 'No autopilot',
    s: 'fox',
    d: 'Mode M, fixed ISO, flying gull, three stars.',
    cam: { mode: 'M', auto: false, N: 21, T: 9, S: 12, af: 'S', f: 85 },
    k: [
      ['Mode M, fixed ISO', x => x.c.mode === 'M' && !x.c.auto],
      ['Three stars', x => x.rev.stars === 3]
    ],
    i: 'What must be right first when something flies? Begin there, and let brightness come last.',
    h: 'AF-C first. Then the shutter, 1/1000 or faster. Then the aperture. Use ISO last, to bring the meter to zero.'
  },
  {
    id: 'b15',
    t: 'Starbursts',
    s: 'night',
    d: 'A clean, deep night view for a calendar, from a tripod, with the lamps drawn as stars.',
    cam: { mode: 'P', auto: true },
    k: [
      ['Tripod', x => x.c.tripod],
      ['f/11 to f/16', x => x.r.N >= 21 && x.r.N <= 24],
      ['ISO 100', x => x.r.S === 0],
      ['Street sharp', GOALS.sharp],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Rays grow when light passes a small opening. That costs a lot of light, and grain is not allowed. What is left?',
    h: 'A small aperture draws the stars: tripod, A mode at f/16, ISO 100. Count the stops, it needs several more seconds.'
  },
  {
    id: 'b16',
    t: 'Texture in the tide',
    s: 'sea',
    d: 'Moving water that still has shape: not frozen, not fog.',
    cam: { subj: 'posts', mode: 'S', T: 21 },
    k: [['1/4 to 1 second', x => x.r.Tv >= 0.24 && x.r.Tv <= 1.01], ['Posts sharp', GOALS.at('posts')], CHECKS.steady, CHECKS.bright],
    i: 'Too fast and the water freezes, too slow and it turns to fog. Look for a time in between, and think of your hands.',
    h: 'S mode at about half a second, on the tripod. If it gets too bright, add the 3-stop ND filter.'
  },
  {
    id: 'b17',
    t: 'Guest of honour',
    s: 'birthday',
    d: 'The family wants the guest sharp and the candles soft, in the light of the evening. No flash. Guests move, so keep the shutter at 1/125 or faster.',
    cam: { subj: 'guest', mode: 'A', N: 15, eye: false },
    k: [
      ['Guest’s eyes sharp', x => x.at('guest') < 3],
      ['Candles clearly soft', x => x.at('candles') > 7],
      CHECKS.hand,
      ['1/125 or faster', x => x.r.T >= 21],
      ['ISO 3200 or lower', x => x.r.S <= 15],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'The camera takes what is nearest. How can it know who the guest is? Then set the speed and let the rest follow.',
    h: 'The camera grabs the candles, because they are nearer. Turn on subject recognition. S mode at 1/125 opens the aperture, and Auto ISO does the rest.'
  },
  {
    id: 'b18',
    t: 'Not a silhouette',
    s: 'window',
    d: 'The florist wants to see the leaves and the pot, not a dark outline. The garden may turn white.',
    cam: { subj: 'plant', mode: 'A', N: 12 },
    k: [
      ['Plant bright enough', x => Math.abs(x.r.off) <= 1],
      ['Plant sharp', x => x.at('plant') < 3],
      CHECKS.hand,
      CHECKS.steady,
      ['ISO 400 or lower', x => x.r.S <= 6]
    ],
    i: 'The bright window fools the meter. Tell the camera that the plant matters more.',
    h: 'The bright window fools the meter, so the plant comes out far too dark. Dial exposure compensation to about +1.7.'
  },
  {
    id: 'b20',
    t: 'True colours',
    s: 'birthday',
    d: 'The baker wants the cake as it really looks: no orange cast, and sharp from the front to the candles.',
    cam: { subj: 'cake', mode: 'A', N: 3 },
    k: [
      ['Orange cast removed', x => x.c.wb <= -4],
      ['Cake sharp', x => x.at('cake') < 1],
      ['Candles sharp', x => x.at('candles') < 1],
      ['ISO 800 or lower', x => x.r.S <= 9],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Candlelight is orange, and the camera can cancel that. A cake keeps still, so time costs you nothing.',
    h: 'Set white balance to Tungsten and tap the cake. f/5.6 keeps everything sharp through to the candles. A cake keeps still, so use the tripod and set ISO to 200 yourself.'
  },
  {
    id: 'b21',
    t: 'Shape and garden',
    s: 'window',
    d: 'A poster: the plant as a dark shape, the garden behind it sharp and full of colour.',
    cam: { subj: 'garden', mode: 'A', N: 6 },
    k: [
      ['Garden correctly bright', x => GOALS.bright(x)],
      ['Plant outline sharp', x => x.at('plant') < 3],
      ['Garden sharp', x => x.at('garden') < 3],
      ['ISO 400 or lower', x => x.r.S <= 6],
      CHECKS.steady
    ],
    i: 'This time the bright garden decides how light the photo is. Two distances have to be sharp.',
    h: 'This time expose for the garden: exposure compensation of about −0.7. Two distances have to be sharp, so use f/16.'
  },
  {
    id: 'b22',
    t: 'Kit zoom indoors',
    s: 'living',
    d: 'You only have the kit zoom, and the room is dim for it. Bring home a sharp photo without any grain.',
    cam: { mode: 'S', T: 24, lens: 'kit' },
    k: [
      ['Kit zoom', x => x.c.lens === 'kit'],
      ['Sofa sharp', x => x.at('main') < 1.5],
      ['ISO 200 or lower', x => x.r.S <= 3],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'This lens lets in little light, and grain comes from a high ISO. Does anything in this room move?',
    h: 'At 1/250 this lens needs a high ISO. But a sofa keeps still, so time costs nothing: tripod, A mode and ISO 100 or 200. The shutter may stay open as long as it likes.'
  },
  {
    id: 'b23',
    t: 'Owl country',
    s: 'lookout',
    d: 'A nature magazine wants the place, not the feathers: a small owl, with the valley behind it sharp as well.',
    cam: { subj: 'owl', mode: 'A', N: 3, f: 135 },
    k: [
      ['35 to 60 mm', x => x.c.f >= 35 && x.c.f <= 60],
      ['Owl sharp', x => x.seen('owl') && x.at('owl') < 3],
      ['Valley sharp too', x => x.b.bg * 1080 < 1],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'The place is the subject here. What does a shorter length do to the size of the owl, and to the depth?',
    h: 'Zoom out until the owl is only a small part of the photo. A shorter length also keeps more of the valley sharp, and f/8 does the rest.'
  },
  {
    id: 'b24',
    t: 'Eye contact',
    s: 'lookout',
    d: 'A bird guide needs the owl large, with its face turned to you. It moves without warning, so keep the shutter at 1/500 or faster.',
    cam: { subj: 'owl', lens: 'p70350', f: 70, mode: 'S', T: 18 },
    k: [
      ['300 mm or longer', x => x.c.f >= 300],
      ['Face turned to you', x => x.seen('owl') && !x.c.pose],
      ['Eyes sharp', x => x.seen('owl') && x.at('owl') < 3],
      ['1/500 or faster', x => x.r.T >= 27],
      ['ISO 800 or lower', x => x.r.S <= 9],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Size comes first, then speed: the owl may turn its head at any moment. After that, you need patience.',
    h: 'The real 70-350 is on the camera, so zoom in all the way. Its stabilizer calms your hands, not the owl: set 1/500. Then wait until it glances your way.'
  },
  {
    id: 'b25',
    t: 'Room for rent',
    s: 'lounge',
    d: 'The owner wants the whole room in one clean, sharp photo. Ella may stay, she keeps still.',
    cam: { subj: 'ella', lens: 's1018', f: 18, mode: 'A', N: 9 },
    k: [
      ['12 mm or wider', x => x.c.f <= 12],
      ['Armchair and floor lamp sharp', x => x.at('chair') < 1 && x.at('lamp') < 1],
      ['f/8 to f/11', x => x.r.N >= 18 && x.r.N <= 21],
      ['ISO 100', x => x.r.S === 0],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Fit in the room first. Then depth, then a clean file. The room keeps still, so time costs you nothing.',
    h: 'Zoom out to 10 mm. There f/8 keeps everything sharp, from the armchair to the far wall. Set ISO to 100. The photo then takes about two seconds, so use the tripod.'
  },
  {
    id: 'b26',
    t: 'Lamps on',
    s: 'lounge',
    d: 'Ella at home in the evening, with the floor lamp glowing softly behind her. The colours must feel as warm as the room.',
    cam: { subj: 'ella', mode: 'A', N: 12, f: 24, cx: 0.61, cy: 0.58, wb: -6 },
    k: [
      ['Ella and the lamp in the photo', x => x.seen('ella') && x.seen('lamp')],
      ['Ella sharp', GOALS.at('ella')],
      ['Lamp clearly soft', x => x.at('lamp') > 5],
      ['Warm colours', x => x.c.wb >= -1],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'One setting takes the warmth out of this room. And how does a lamp go soft while it stays in the photo?',
    h: 'White balance is still set to Tungsten, which takes the warmth away: go back to Auto. Zooming in would lose the lamp, so open the aperture instead.'
  },
  {
    id: 'b27',
    t: 'Ten plants',
    s: 'window',
    d: 'The florist has ten plants to photograph while the sun comes and goes. Let the camera measure the plant itself, without compensation.',
    cam: { subj: 'plant', mode: 'A', N: 9 },
    k: [
      ['Compensation at zero', x => !x.c.ec],
      ['Brightness set by the camera', x => x.c.mode !== 'M' || x.c.auto],
      ['Plant bright enough', GOALS.bright],
      ['Plant sharp', GOALS.at('plant')],
      CHECKS.steady
    ],
    i: 'The camera measures the window as well. Can it measure only a small part of the photo?',
    h: 'Under Exp. comp., set metering to Spot and tap the pot. The circle leaves out the window. It also helps with a singer on a black stage.'
  },
  {
    id: 'b28',
    t: 'Fresh snow',
    s: 'snow',
    d: 'January in a dog calendar: Tibu in snow that is white, not grey, and still shows every edge of the path.',
    cam: { subj: 'dog', mode: 'A', N: 9 },
    k: [
      ['White snow', x => x.r.off >= -1],
      ['Detail left in the snow', x => x.r.off <= 1],
      ['Eye sharp', GOALS.at('eye')],
      CHECKS.hand,
      CHECKS.steady
    ],
    i: 'A meter turns everything into middle grey, also snow. In which direction do you correct it?',
    h: 'The meter turns snow grey. Dial exposure compensation to about +1.7. Under Picture, Zebra marks what turns pure white.'
  },
  {
    id: 'b29',
    t: 'White fur',
    s: 'snow',
    d: 'The breeder wants Tibu as he really looks: his fur white, not blue, and the forest soft behind him.',
    cam: { subj: 'dog', mode: 'A', N: 15, wb: -1 },
    k: [
      ['No colour cast', x => x.c.wb === 0 || x.c.wb === 2],
      ['Soft forest', x => x.b.bg * 1080 > 25],
      ['Eye sharp', GOALS.at('eye')],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Three things to solve: the blue of the shade, the meter that turns snow grey, and a forest that is too clear.',
    h: 'Shade is blue: set white balance to Cloudy. Then zoom to 85 mm at f/2, and dial +1.7 for the snow.'
  },
  {
    id: 'b32',
    t: 'Rush hour',
    s: 'bike',
    d: 'A courier service wants speed on its poster: the whole bike, and the street behind it drawn into long lines.',
    cam: { mode: 'S', T: 30, af: 'C', f: 35 },
    k: [
      ['35 mm or wider', x => x.c.f <= 35],
      ['Whole bike in the photo', allOf('main', [0.15, 0.042, 0.073, 0.283])], // from the helmet to the wheels
      ['Panning', x => x.c.pan],
      ['Long lines behind', x => x.b.bgMotion > 0.08],
      ['Cyclist sharp', x => GOALS.frozen(x) && GOALS.sharp(x)],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Move with the bike, and the street draws the lines. The longer it takes, the longer they get.',
    h: 'Under Lens, pan with the cyclist. A short lens draws short lines, so 1/30 is not slow enough here. Go to 1/15. The spokes disappear, and that looks right.'
  },
  {
    id: 'b33',
    t: 'Through the town',
    s: 'bike',
    d: 'A city guide wants the street as much as the cyclist: cars, café and houses, and free road ahead. You only have the kit zoom.',
    cam: { mode: 'S', T: 33, af: 'C', f: 50, lens: 'kit' },
    k: [
      ['Kit zoom at 20 mm or wider', x => x.c.lens === 'kit' && x.c.f <= 20],
      ['Cyclist in the left half', x => x.seen('main') && x.across('main') < 0.5],
      ['Movement frozen', GOALS.frozen],
      ['ISO 200 or lower', x => x.r.S <= 3],
      CHECKS.focus,
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Show more street, and the cyclist gets small. How much speed does something small need? Then wait for the right place.',
    h: 'Zoom out to 18 mm. The cyclist is small there and crosses little of the photo, so 1/250 freezes the movement and the ISO stays low. Press while the cyclist is on the left.'
  },
  {
    id: 'b34',
    t: 'Two metres wide',
    s: 'harbour',
    d: 'The town hall will print this view two metres wide: the whole church tower, every window crisp, no grain, and still evening.',
    cam: { subj: 'tower', mode: 'A', N: 24, f: 35 },
    k: [
      ['Whole tower in the photo', allOf('tower', [0.03, 0.302, 0.03, 0.2])],
      ['f/5.6 to f/11', x => x.r.N >= 15 && x.r.N <= 21],
      ['ISO 100', x => x.r.S === 0],
      ['Tower sharp', GOALS.at('tower')],
      CHECKS.steady,
      ['Evening, not day', x => x.r.off <= 0 && x.r.off >= -2]
    ],
    i: 'Make the tower fit first. It is far away, so you do not need the smallest opening. What gives the cleanest file?',
    h: 'Zoom out until the tower fits. It is far away, so f/8 is enough, and sharper than f/16. Tripod, ISO 100, compensation about −0.7. On your a6700, add the 2 s self-timer.'
  },
  {
    id: 'b35',
    t: 'The tower, twice',
    s: 'harbour',
    d: 'A calendar wants the tower and its reflection in one photo, in water that lies still. You left the ND filters at home.',
    cam: { subj: 'tower', mode: 'A', N: 9, f: 35 },
    k: [
      ['Tower and reflection in the photo', x => x.seen('tower') && x.seen('mirror')],
      ['4 seconds or longer', x => x.r.Tv >= 3.9],
      ['No ND filter', x => !x.c.nd],
      ['Tower sharp', GOALS.at('tower')],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Ripples even out with time. At this hour there is little light, and that helps you.',
    h: 'Zoom out to 16 mm. So little light is left that you need no filter: on the tripod, ISO 100 and f/11 take about six seconds. In that time every ripple evens out.'
  },
  {
    id: 'b36',
    t: 'Eye to eye',
    s: 'bloom',
    d: 'A nature magazine wants the head of this butterfly as large as your macro lens can show it. The eye has to be sharp. The wings may go soft.',
    cam: { subj: 'main', mode: 'A', N: 15, mag: 0.2 },
    k: [
      ['Life size, 1:1', x => x.c.mag > 0.99],
      ['Handheld', x => !x.c.tripod],
      ['1/500 or faster', x => x.r.T >= 27],
      ['Eye sharp', GOALS.sharp],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'As near as the lens can go. There, even a small sway is a large movement, and it changes the distance too.',
    h: 'Turn the Distance dial to the end. The flower sways a millimetre or two, and that is enough to lose the eye: use AF-C. S mode at 1/500 freezes the sway and your own trembling.'
  },
  {
    id: 'b37',
    t: 'Every spot on the wing',
    s: 'bloom',
    d: 'Experts name this butterfly by the pattern under its wings. They need the head and the wing sharp in one photo, and as little noise as the wind allows.',
    cam: { subj: 'main', mode: 'A', N: 9, mag: 1, af: 'C' },
    k: [
      ['A third of life size or larger', x => x.c.mag >= 0.33],
      ['Head and wing sharp', x => x.at('eye') < 3 && x.at('wing') < 3],
      ['ISO 1600 or lower', x => x.r.S <= 12],
      ['Handheld', x => !x.c.tripod],
      ['Movement frozen', GOALS.frozen],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'The nearer you are, the thinner the sharp zone. You may step back a little.',
    h: 'At 1:1 even f/16 is not enough. Step back to 1:3 and close to f/11: the smaller the butterfly in the photo, the deeper the sharp zone.'
  },
  {
    id: 'b38',
    t: 'Silk at noon',
    s: 'falls',
    d: 'A spa wants water like silk on its wall, photographed in the middle of the day. The rocks stay sharp and the white water keeps its detail.',
    cam: { mode: 'S', T: 27 },
    k: [
      ['1 second or longer', x => x.r.Tv >= 0.99],
      ['f/11 or wider', x => x.r.N <= 21],
      ['Waterfall sharp', GOALS.at('fall')],
      CHECKS.steady,
      ['White with detail', x => x.r.off <= 1 && x.r.off >= -2]
    ],
    i: 'Silk needs time, and at noon there is too much light for it. What can take the light away?',
    h: 'No aperture is small enough for one second by day. Under Lens, add the tripod and the 6-stop ND filter, then use S mode. Dark rocks fool the meter, so set compensation to −1.'
  },
  {
    id: 'b39',
    t: 'Slow by hand',
    s: 'falls',
    d: 'No tripod and no filter, but a hiking guide wants water that flows and still has shape. How slow can your hands go?',
    cam: { mode: 'S', T: 21, f: 50 },
    k: [
      CHECKS.hand,
      ['No ND filter', x => !x.c.nd],
      ['1/8 to 1/4 second', x => x.r.Tv >= 0.12 && x.r.Tv <= 0.26],
      ['Waterfall sharp', GOALS.at('fall')],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Your hands can go slower with one kind of lens than with another. Which one hides the trembling?',
    h: 'SteadyShot gives your hands about three stops. At 50 mm that is not enough for 1/8, at 16 mm it is. Zoom out and use S mode at 1/8. Dark rocks fool the meter, so set compensation to −1.'
  },
  {
    id: 'b40',
    t: 'A sky full of points',
    s: 'stars',
    d: 'A friend wants the Milky Way above the hill for the living room wall. Every star has to be a point, not a disc and not a line.',
    cam: { mode: 'A', N: 9, f: 24, cx: 0.34, cy: 0.62 },
    k: [
      ['Milky Way and hill in the photo', x => x.seen('way') && x.seen('hill')],
      ['Stars in focus', GOALS.at('main', 1.5)],
      ['Stars are points, not lines', GOALS.points],
      ['ISO 3200 or lower', GOALS.clean],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Stars need a lot of light, but they move. Autofocus finds nothing in the dark, and the camera should not guess the brightness.',
    h: 'Use a tripod and M mode with a fixed ISO. Zoom out to 16 mm, open to f/1.4, and focus by hand at ∞. 15 seconds and ISO 3200 are enough.'
  },
  {
    id: 'b41',
    t: 'The tree and the stars',
    s: 'stars',
    d: 'A travel magazine wants the quiver tree, two metres away, and the stars behind it. Both sharp, in one photo.',
    cam: { mode: 'M', auto: false, N: 3, T: -12, S: 15, tripod: true, af: 'M', mf: 0, f: 16 },
    k: [
      ['Quiver tree in the photo', x => x.seen('tree')],
      ['Quiver tree sharp', GOALS.at('tree', 2)],
      ['Stars in focus', GOALS.at('main', 1.5)],
      ['Stars are points, not lines', GOALS.points],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Focus on the stars and the tree is soft. Focus on the tree and the stars are. What lies between, and what makes the zone deeper?',
    h: 'Close the aperture to f/2 and focus by hand between the two, at about 5 m. 20 seconds win back some of the light, and at 16 mm the stars are still points.'
  },
  {
    id: 'b44',
    t: 'Wings up',
    s: 'fox',
    d: 'A sailing club wants the gull on its flag: wings at the very top, every feather crisp. Choose it from a burst.',
    cam: { mode: 'A', N: 18, af: 'S', f: 85 },
    k: [
      ['Chosen from a burst', x => ['hi', 'lo'].includes(x.c.drive)],
      ['Wings at the top', x => x.c.pose === 0],
      ['Movement frozen', GOALS.frozen],
      ['Eye sharp', GOALS.sharp],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'The wings are at the top for only a moment. Take many photos, freeze each of them, and keep the focus on the gull.',
    h: 'S mode at 1/2000 and AF-C. Under Shutter, set the drive mode to Continuous Shooting Hi. Hold the button while the wings beat, then keep the photo with the wings up.'
  },
  {
    id: 'b46',
    t: 'Bed and sea',
    s: 'bedroom',
    d: 'A guesthouse wants one photo for its website: the whole room in good light, and the sea through the open door.',
    cam: { lens: 's1018', mode: 'A', N: 9, f: 18 },
    k: [
      ['12 mm or wider', x => x.c.f <= 12],
      ['Bed bright enough', x => x.seen('main') && Math.abs(x.light('main')) <= 2],
      ['Sea view kept', x => x.seen('view') && Math.abs(x.light('view')) <= 2],
      ['Bed and sea view sharp', x => x.at('main') < 1.5 && x.at('view') < 1.5],
      ['ISO 100', x => x.r.S === 0],
      CHECKS.steady
    ],
    i: 'No single photo holds both the bed and the sea. Take several, from dark to bright, without moving the camera.',
    h: 'Tripod, 10 mm, f/8 and ISO 100. Under Shutter, set the drive mode to Bracketing 2 EV, 5 photos. After the press, choose Join the photos.'
  },
  {
    id: 'b47',
    t: 'Three are enough',
    s: 'bedroom',
    d: 'An agent has twenty rooms to photograph today, so three photos for each have to do. Bed and sea view must both be right.',
    cam: { lens: 's1018', mode: 'A', N: 18, f: 10, auto: false, S: 0, tripod: true },
    k: [
      ['Three photos, joined', x => x.c.joined && x.c.drive !== 'bracket5'],
      ['Bed bright enough', x => x.seen('main') && Math.abs(x.light('main')) <= 2],
      ['Sea view kept', x => x.seen('view') && Math.abs(x.light('view')) <= 2],
      ['Bed and sea view sharp', x => x.at('main') < 1.5 && x.at('view') < 1.5],
      CHECKS.steady
    ],
    i: 'The middle photo of three decides where the row begins and ends. Which of them would be too bright to be of use?',
    h: 'The bright photo of a normal bracket is wasted here. Set compensation to −2, so that Bracketing 2 EV reaches from the bright view to the room. Then join the photos.'
  },
  /* b80 to b83: the lamp around the breakfast table. b84 to b86: one camp at three hours. */
  {
    id: 'b80',
    t: 'Every layer',
    s: 'breakfast',
    d: 'A baker is proud of the thin layers and wants to see each one of them. In this light the croissant looks flat.',
    cam: { mode: 'A', N: 15, lamp: 0 },
    k: [CHECKS.crust, CHECKS.focus, CHECKS.steady, CHECKS.bright],
    i: 'A surface shows when each little ridge throws a shadow. From where does the light have to come for that?',
    h: 'Under Light, put the small lamp at the right or the left, so that it grazes the crust. Light from the front fills every little shadow.'
  },
  {
    id: 'b81',
    t: 'Like liquid gold',
    s: 'breakfast',
    d: 'A beekeeper needs a label for the jar. The honey has to glow from within.',
    cam: { mode: 'A', N: 12, lamp: 1, subj: 'honey' },
    k: [CHECKS.glow, ['Honey sharp', GOALS.at('honey')], CHECKS.steady, CHECKS.bright],
    i: 'Honey, tea and leaves let light through. Where must the lamp stand, so that its light reaches you through the honey?',
    h: 'Under Light, put the lamp behind the table. Then tap the honey, so that the camera focuses on it.'
  },
  {
    id: 'b82',
    t: 'For the shop',
    s: 'breakfast',
    d: 'An online shop wants the crust to show, and nothing hidden in a dark shadow.',
    cam: { mode: 'A', N: 15, lamp: 6 },
    k: [CHECKS.crust, CHECKS.gentle, CHECKS.focus, CHECKS.steady, CHECKS.bright],
    i: 'The side light may stay. What could send a little of it back into the dark side?',
    h: 'Under Light, keep the lamp at the side and add the white card opposite. It lifts the shadows, and the crust keeps its shape.'
  },
  {
    id: 'b83',
    t: 'Before sunrise',
    s: 'breakfast',
    d: 'A novel opens in a bakery at four in the morning. The cover should be dark, and one side of the croissant lost in shadow.',
    cam: { mode: 'A', N: 12, lamp: 0, soft: true, card: true, asks: { tone: [-6.5, -2.5] } },
    k: [
      ['One side lost in shadow', GOALS.drama],
      ['One to two stops darker', x => x.r.off >= -6.5 && x.r.off <= -2.5],
      CHECKS.focus,
      CHECKS.steady
    ],
    i: 'Two things make a photo dark: how much light you let in, and how much of it reaches the shadows. Change both.',
    h: 'Under Light, take a small lamp at the side and put the white card away. Then dial exposure compensation to about −1.3.'
  },
  {
    id: 'b84',
    t: 'The last warm hour',
    s: 'campnoon',
    d: 'An outdoor shop wants a warm evening with long shadows, sharp from the lantern to the hills. You are here at noon.',
    cam: { mode: 'A', N: 6 },
    k: [
      ['Golden hour', x => x.c.scene === 'camp'],
      ['Lantern sharp', GOALS.sharp],
      ['Bush sharp', GOALS.at('bush')],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'No setting makes a shadow longer. Sometimes the best thing a photographer can do is wait.',
    h: 'Under Light, choose Golden hour. Then close the aperture to f/8, so that lantern and hills are both sharp.'
  },
  {
    id: 'b85',
    t: 'Lantern hour',
    s: 'campnoon',
    d: 'A tent maker wants the lantern to shine and the hills still to be seen. No grain in the sky.',
    cam: { mode: 'A', N: 12 },
    k: [
      ['Blue hour', x => x.c.scene === 'campblue'],
      ['Lantern sharp', GOALS.sharp],
      ['ISO 100', x => x.r.S === 0],
      ['Not brighter than the evening', x => x.r.off >= -2 && x.r.off <= 0],
      CHECKS.steady
    ],
    i: 'The lantern burns all day, but one sees it only when the light around it has become as weak. And weak light needs time.',
    h: 'Under Light, choose Blue hour. Take the tripod, set ISO to 100 and dial exposure compensation to about −0.7, or the camera turns evening into day.'
  },
  {
    id: 'b86',
    t: 'Nothing but the hat',
    s: 'camp',
    d: 'A catalogue wants the hat in its true colour, without the orange of the evening, and the hills soft behind it.',
    cam: { mode: 'A', N: 18, subj: 'hat' },
    k: [
      ['Midday light', x => x.c.scene === 'campnoon'],
      ['Hat sharp', GOALS.at('hat')],
      ['Zoomed in to 50 mm or more', x => x.c.f >= 50 && x.seen('hat')],
      ['f/2.8 or wider', x => x.r.N <= 9],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Evening light colours everything it touches. When is the light of the sun closest to white?',
    h: 'Under Light, choose Midday. Zoom to 50 mm, pull the frame to the hat, tap it and open to f/2.8.'
  },
  {
    id: 'b94',
    t: 'Stay on the gull',
    s: 'fox',
    d: 'A bird guide wants the gull large and sharp in flight. The gull never keeps still, so the focus has to go with it.',
    cam: { mode: 'A', N: 18, af: 'S', eye: false, f: 50 },
    k: [
      ['Tracking follows the gull', GOALS.tracks],
      ['85 mm or longer', x => x.c.f >= 85],
      ['Gull in the photo', x => x.seen('main')],
      ['Eye sharp', GOALS.sharp],
      ['Movement frozen', GOALS.frozen],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'A focus that stays where you put it is too late for a bird. Which area moves by itself, and which focus mode does it need?',
    h: 'Under Focus, choose AF-C and Tracking. Zoom to 85 mm and set S mode at 1/2000. Tap the gull, and press while the frame follows it.'
  },
  {
    id: 'b95',
    t: 'The nearer eye',
    s: 'lion',
    d: 'A museum wants the lion on its ticket: only the head, the eye on our side perfectly sharp, and the paintings behind it no more than colours.',
    cam: { mode: 'P', f: 24 },
    k: [
      ['70 mm or longer', x => x.c.f >= 70],
      ['Nearer eye sharp', GOALS.at('near')],
      ['Soft background', x => x.b.bg * 1080 > 20],
      CHECKS.hand,
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Three things make the wall go soft: the lens, the aperture, and how near you are. With so little depth, where exactly must the focus lie?',
    h: 'Zoom to 85 mm, A mode, f/2. Move the frame to the head and tap the eye that is nearer to you.'
  },
  {
    id: 'b96',
    t: 'Lion, horse and painting',
    s: 'lion',
    d: 'The studio opens its door to visitors. The invitation should show it all, sharp from the lion to the paintings, and taken by hand.',
    cam: { mode: 'A', N: 3, f: 50 },
    k: [
      ['28 mm or shorter', x => x.c.f <= 28],
      ['Lion sharp', GOALS.at('main')],
      ['Horse sharp', x => x.seen('horse') && x.at('horse') < 3],
      ['Painting sharp', x => x.seen('painting') && x.at('painting') < 3],
      CHECKS.hand,
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Three things at three distances. Which two controls make the sharp zone deep enough for all of them?',
    h: 'Zoom out to 24 mm and close the aperture to f/8. Focus on the lion, and the paintings behind it are sharp too.'
  },
  {
    id: 'b97',
    t: 'A circle on the wood',
    s: 'ukulele',
    d: 'The poster for tonight: the ukulele with all the colour of its wood, in a dark hall. Let the camera measure the wood itself, without compensation.',
    cam: { mode: 'A', N: 9, f: 70 },
    k: [
      ['Spot metering', x => x.c.meter === 'spot'],
      ['Compensation at zero', x => !x.c.ec],
      ['100 mm or longer', x => x.c.f >= 100],
      CHECKS.focus,
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Multi counts the dark hall as well. Which mode measures only a small circle, and what must not be inside that circle?',
    h: 'Zoom to 135 mm, so that the wood is larger than the circle. Choose Spot under Exp. comp. and tap the ukulele below its strings.'
  },
  {
    id: 'b98',
    t: 'Ready before the show',
    s: 'ukulele',
    d: 'In five minutes someone will play here. Set the camera now: fast enough for moving hands, no flash, and little noise.',
    cam: { mode: 'M', N: 18, T: 18, f: 50, af: 'C' },
    k: [
      ['1/200 or faster', x => x.r.T >= 23],
      ['ISO 1600 or lower', x => x.r.S <= 12],
      ['Ukulele and microphone in the photo', x => x.seen('main') && x.seen('mic')],
      CHECKS.hand,
      CHECKS.focus,
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'The wood stands still, but hands will not. Where does the light for a fast shutter come from, if the ISO may not rise?',
    h: 'Open the aperture to f/2.8, then set 1/200. Turn compensation down to −3, because Multi counts the dark hall.'
  },
  /* b100 to b105: the product studio. A black, a shiny and a clear thing, each needs its own light. */
  {
    id: 'b100',
    t: 'Black on black',
    s: 'blackcam',
    d: 'A shop for old cameras loves dark photos. But one has to see where the camera ends and the background begins.',
    cam: { mode: 'A', N: 18, auto: false, S: 0, tripod: true, lamp: 0, soft: true },
    k: [CHECKS.apart, CHECKS.readable, CHECKS.focus, CHECKS.steady, CHECKS.bright],
    i: 'The main light shows the front. What if the paper around the camera were brighter than the camera itself?',
    h: 'Under Light, choose Second and put a large lamp behind the camera, set to 0 stops, as strong as the main light. The paper gets brighter, the black body stands out.'
  },
  {
    id: 'b101',
    t: 'Blue behind',
    s: 'blackcam',
    d: 'A poster needs a blue background. The camera keeps its true colours, sharp from strap to body, at ISO 100.',
    cam: { mode: 'A', N: 9, lamp: 1, soft: true, tripod: true },
    k: [
      ['Blue on the backdrop only, medium or bright', x => x.c.film === 2 && x.c.back >= 2 && (x.c.lamp2 === -1 || x.c.film2 === 0)],
      CHECKS.readable,
      ['Strap and camera sharp', x => GOALS.sharp(x) && x.at('strap') < 3],
      ['ISO 100', x => x.r.S === 0],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'Colour only one of the lights. And the strap lies nearer than the body, so how deep must the sharp zone be?',
    h: 'Under Light, choose Backdrop: Bright, with blue film. Then f/16 and ISO 100. The tripod holds the long exposure still.'
  },
  {
    id: 'b102',
    t: 'Not in the glass',
    s: 'goldwatch',
    d: 'A watchmaker sends back every photo with a white spot on the dial. It is your lamp, mirrored in the glass.',
    cam: { mode: 'A', N: 18, auto: false, S: 0, tripod: true, lamp: 0 },
    k: [CHECKS.dial, CHECKS.focus, CHECKS.steady, CHECKS.bright],
    i: 'Glass works like a mirror. From where you stand, which places of the lamp does it show you?',
    h: 'Under Light, move the main light to the front right. The glass still mirrors it, but no longer towards the camera.'
  },
  {
    id: 'b103',
    t: 'Gold that shines',
    s: 'goldwatch',
    d: 'The rim is polished gold, and in this light it looks brown. Make it shine, and keep the dial clean.',
    cam: { mode: 'A', N: 18, auto: false, S: 0, tripod: true, lamp: 1, soft: true },
    k: [CHECKS.shine, CHECKS.dial, CHECKS.focus, CHECKS.steady, CHECKS.bright],
    i: 'Polished metal has no brightness of its own. It shows what stands around it. What could it show here?',
    h: 'Under Light, put the large lamp at the left and add the white card opposite. One half of the rim mirrors the lamp, the other the card.'
  },
  {
    id: 'b104',
    t: 'Drawn with ink',
    s: 'perfume',
    d: 'A calm, bright photo for a perfume shop. The bottle should look as if someone had drawn its edges with ink.',
    cam: { mode: 'A', N: 18, auto: false, S: 0, tripod: true, lamp: 0, soft: true },
    k: [CHECKS.darkLines, ['Name sharp', GOALS.sharp], CHECKS.steady, CHECKS.bright],
    i: 'You do not light glass. You light what one sees through it. What is that here?',
    h: 'Under Light, switch the main light off. Then choose Backdrop: Bright. The thick edges bend the light away and turn dark.'
  },
  {
    id: 'b105',
    t: 'Edges of light',
    s: 'perfume',
    d: 'The same bottle for the evening: a dark background, and light running along the glass.',
    cam: { mode: 'A', N: 18, auto: false, S: 0, tripod: true, lamp: -1, back: 3 },
    k: [CHECKS.brightLines, ['Name sharp', GOALS.sharp], CHECKS.steady, CHECKS.bright],
    i: 'Now everything is turned round. The background has to be dark, and the light has to come through the glass towards you.',
    h: 'Under Light, switch the backdrop off and put the main light behind the bottle, a little to one side.'
  },
  {
    id: 'b106',
    t: 'The tripod stayed at home',
    s: 'living',
    d: 'The agent needs the whole room, sharp from the grey couch to the garden. You have only your hands.',
    cam: { mode: 'A', N: 3, f: 18 },
    k: [
      ['12 mm or wider', x => x.c.f <= 12],
      ['Couch, sofa and garden sharp', x => ['couch', 'main', 'garden'].every(k => x.seen(k) && x.at(k) < 1.5)],
      CHECKS.hand,
      ['ISO 800 or lower', x => x.r.S <= 9],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'A very wide lens forgives a lot. It is sharp over a long distance without a tiny aperture, and your hands hardly shake its picture.',
    h: 'Go to 10 mm and set f/5.6. That is enough from the couch to the garden, and it leaves light for a low ISO. Under Shutter, let the time be 1/30 or a little longer.'
  },
  {
    id: 'b107',
    t: 'One corner that sells',
    s: 'living',
    d: 'Every listing needs one small picture that makes people want to sit down. Show the cushions, with the rest of the room soft.',
    cam: { subj: 'cushions', mode: 'A', N: 18, f: 24, lens: 'prime' },
    k: [
      ['30 mm or longer', x => x.c.f >= 30],
      ['Cushions sharp', x => x.seen('cushions') && x.at('cushions') < 1.5],
      ['Garden soft', x => x.b.bg * 1080 > 7],
      CHECKS.steady,
      CHECKS.bright
    ],
    i: 'You want less of the room in the photo, and a garden that melts. Both ask for something else than a photo of the whole room.',
    h: 'Go to 35 mm and move the frame to the sofa. Tap the cushions and open the aperture to f/1.4. The windows fool the meter a little, so add about +0.7.'
  }
];
