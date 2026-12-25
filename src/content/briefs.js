/* Studio briefs: small assignments with checks. */

import { CHECKS, GOALS } from './goals.js';

/* Is everything around a named thing in the photo? sides: how far it reaches to the left, up, right and down, as parts of the whole picture. */
const allOf =
  (key, [left, up, right, down], edge = 0) =>
  x => {
    const zoom = x.c.f / x.s.f0;
    const u = x.across(key);
    const v = x.down(key);
    return u - left * zoom > edge && u + right * zoom < 1 - edge && v - up * zoom > edge && v + down * zoom < 1 - edge;
  };

export const BRIEFS = [
  {
    id: 'b1',
    t: 'Glow',
    s: 'portrait',
    d: 'A magazine wants Ella bright against a melting background.',
    cam: { subj: 'ella', mode: 'A', N: 18 },
    k: [['Bright Ella', x => Math.abs(x.r.off) <= 1], ['f/2 or wider', x => x.r.N <= 6], ['Eye sharp', GOALS.at('eye')], CHECKS.steady],
    h: 'The bright park fools the meter, so Ella comes out dark. Open the aperture and dial exposure compensation to about +0.7.'
  },
  {
    id: 'b2',
    t: 'Mid-flight',
    s: 'fox',
    d: 'Every feather of the flying gull must be crisp.',
    cam: { mode: 'P', af: 'S', f: 105 },
    k: [['Movement frozen', GOALS.frozen], ['Eye sharp', GOALS.sharp], CHECKS.steady, CHECKS.bright],
    h: 'Two things: AF-C, because the gull keeps moving, and S mode at 1/1000 or faster.'
  },
  {
    id: 'b3',
    t: 'Quiet corner',
    s: 'cafe',
    d: 'The café wants a cosy handheld shot for its menu. No visible grain.',
    cam: { mode: 'A', N: 15 },
    k: [CHECKS.hand, CHECKS.focus, CHECKS.steady, ['ISO 1000 or lower', x => x.r.S <= 10], CHECKS.bright],
    h: 'Nothing here moves and SteadyShot helps you, so ISO can stay low. Start by opening the aperture.'
  },
  {
    id: 'b4',
    t: 'Glass sea',
    s: 'sea',
    d: 'A gallery print: water like frosted glass, posts like needles.',
    cam: { subj: 'posts', mode: 'A', N: 9 },
    k: [['8 seconds or longer', x => x.r.Tv >= 7.9], ['Posts sharp', GOALS.at('posts')], CHECKS.steady, CHECKS.bright],
    h: 'Under Lens, add the tripod and the 6-stop ND filter. Then use S mode at 8 seconds or longer.'
  },
  {
    id: 'b5',
    t: 'Red river',
    s: 'night',
    d: 'Unbroken trails of light down the street.',
    cam: { mode: 'A', N: 6 },
    k: [['10 seconds or longer', x => x.r.Tv >= 9.9], ['Street sharp', GOALS.sharp], CHECKS.steady, CHECKS.bright],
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
    h: 'Under Lens, pan with the gull. Then slow the shutter to between 1/40 and 1/20.'
  },
  {
    id: 'b7',
    t: 'Teacup detail',
    s: 'cafe',
    d: 'The potter only cares about the cup. Everything else can go.',
    cam: { subj: 'cup', mode: 'A', N: 12, area: 'wide' },
    k: [['Cup sharp', GOALS.at('cup')], ['f/2 or wider', x => x.r.N <= 6], CHECKS.steady, CHECKS.bright],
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
    h: 'A small aperture draws the stars: tripod, A mode at f/16, ISO 100. Count the stops, it needs several more seconds.'
  },
  {
    id: 'b16',
    t: 'Texture in the tide',
    s: 'sea',
    d: 'Moving water that still has shape: not frozen, not fog.',
    cam: { subj: 'posts', mode: 'S', T: 21 },
    k: [['1/4 to 1 second', x => x.r.Tv >= 0.24 && x.r.Tv <= 1.01], ['Posts sharp', GOALS.at('posts')], CHECKS.steady, CHECKS.bright],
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
    h: 'The bright window fools the meter, so the plant comes out far too dark. Dial exposure compensation to about +1.7.'
  },
  {
    id: 'b19',
    t: 'Walkies',
    s: 'pet',
    d: 'Tibu just heard the lead and cannot sit still. Take a sharp photo before you go. No smeared face, no heavy grain.',
    cam: { subj: 'dog', mode: 'P', af: 'S' },
    k: [
      ['1/250 or faster', x => x.r.T >= 24],
      ['Movement frozen', x => GOALS.frozen(x)],
      ['Eye sharp', x => x.at('eye') < 3],
      ['ISO 3200 or lower', x => x.r.S <= 15],
      CHECKS.steady,
      CHECKS.bright
    ],
    h: 'S mode at 1/250, and AF-C because the dog keeps shifting. A fidget needs less speed than a run, so ISO can stay lower.'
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
    h: 'This time expose for the garden: exposure compensation of about −0.7. Two distances have to be sharp, so use f/16.'
  },
  {
    id: 'b22',
    t: 'Kit zoom indoors',
    s: 'pet',
    d: 'You only have the kit zoom, and the room is dim for it. Keep the dog sharp, without strong grain.',
    cam: { subj: 'dog', mode: 'S', T: 24, lens: 'kit', af: 'C' },
    k: [
      ['Kit zoom', x => x.c.lens === 'kit'],
      ['Dog not smeared', x => GOALS.frozen(x)],
      ['Eye sharp', x => x.at('eye') < 3],
      ['ISO 3200 or lower', x => x.r.S <= 15],
      CHECKS.steady,
      CHECKS.bright
    ],
    h: 'At 1/250 this lens needs ISO 6400. Follow the dog’s head with the camera instead: pan, and 1/60 is enough. With a real dog the paws still blur a little, and that looks right.'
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
    h: 'Shade is blue: set white balance to Cloudy. Then zoom to 85 mm at f/2, and dial +1.7 for the snow.'
  },
  {
    id: 'b30',
    t: 'Mid-step',
    s: 'market',
    d: 'A travel magazine wants Kana on the way through the market: in mid-step, large in the frame, and the street behind sharp too.',
    cam: { subj: 'kana', mode: 'A', N: 6 },
    k: [
      ['In mid-step', x => x.c.pose !== 2],
      ['At least half as tall as the photo', x => x.seen('kana') && (1.6 * x.c.f) / (15.5 * x.sub.z) >= 0.5], // Kana is 1.6 m tall
      ['Step frozen', GOALS.frozen],
      ['Eye sharp', GOALS.at('kana')],
      ['Far end of the street sharp', x => x.b.bg * 1080 < 2],
      CHECKS.steady,
      CHECKS.bright
    ],
    h: 'Get ready before Kana comes: 35 mm, f/8, AF-C, and mode M with Auto ISO at 1/250. Then watch the feet, and press when the step is widest.'
  },
  {
    id: 'b31',
    t: 'An empty market',
    s: 'market',
    d: 'An architect wants the whole street, sharp and without people. But Kana walks through it again and again.',
    cam: { subj: 'column', mode: 'A', N: 9, f: 35 },
    k: [
      ['The whole street: 18 mm or shorter', x => x.c.f <= 18],
      ['Nobody to be seen', x => x.b.motion > 0.5 || x.across('kana') > 1.12], // walked through, or walked out
      ['Sharp from the chair to the columns', x => x.at('chair') < 1 && x.at('column') < 1],
      CHECKS.steady,
      CHECKS.bright
    ],
    h: 'In 8 seconds a walker leaves no trace. Under Lens, add the tripod and the 6-stop ND filter, then use S mode. Press while Kana walks, not while Kana stands still.'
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
    h: 'Close the aperture to f/2 and focus by hand between the two, at about 5 m. 20 seconds win back some of the light, and at 16 mm the stars are still points.'
  },
  {
    id: 'b42',
    t: 'A circle on the face',
    s: 'stage',
    d: 'The poster for the next festival: Kana’s face with all its colour, in a black hall. The light changes all the time, so let the camera measure the face itself, without compensation.',
    cam: { mode: 'A', N: 9, lens: 'zoom28', f: 50, af: 'C' },
    k: [
      ['Spot metering', x => x.c.meter === 'spot'],
      ['Compensation at zero', x => !x.c.ec],
      ['Face right', GOALS.bright],
      ['Eye sharp', GOALS.at('eye')],
      ['Movement frozen', GOALS.frozen],
      CHECKS.steady
    ],
    h: 'At 50 mm the circle is larger than the face, so it reads dark hair and curtain as well. Zoom to 120 mm, choose Spot under Exp. comp. and tap between the eyes and the mouth.'
  },
  {
    id: 'b43',
    t: 'Open arms',
    s: 'stage',
    d: 'The organisers want the moment in which Kana opens both arms. You sit in the second row, without a tripod and without a flash.',
    cam: { mode: 'M', N: 18, T: 18, lens: 'zoom28', f: 120, af: 'C', ec: -7, pose: 2 },
    k: [
      ['Both arms open', x => x.c.pose === 2],
      ['Room around both hands', allOf('main', [0.055, 0, 0.06, 0.083], 0.05)],
      ['Hands frozen', GOALS.frozen],
      ['ISO 1600 or lower', x => x.r.S <= 12],
      ['Handheld', x => !x.c.tripod],
      CHECKS.focus,
      CHECKS.steady,
      CHECKS.bright
    ],
    h: 'Open to f/2.8 first, then set 1/200. Zoom out to 70 mm, so that the hands have room. Now wait, and press when the arms go up.'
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
    h: 'S mode at 1/2000 and AF-C. Under Shutter, set the drive mode to Continuous Shooting Hi. Hold the button while the wings beat, then keep the photo with the wings up.'
  },
  {
    id: 'b45',
    t: 'In step with Kana',
    s: 'market',
    d: 'A city blog wants Kana walking, the eye sharp and the street soft. Kana keeps coming closer, so the focus has to keep up.',
    cam: { subj: 'kana', mode: 'A', N: 18, af: 'S', eye: false, f: 35 },
    k: [
      ['Tracking follows Kana', GOALS.tracks],
      ['50 mm or longer', x => x.c.f >= 50],
      ['Kana in the photo, walking', x => x.seen('kana') && x.c.pose !== 2],
      ['Eye sharp', GOALS.at('kana')],
      ['Soft street behind', x => x.b.bg * 1080 > 9],
      ['Step frozen', GOALS.frozen],
      CHECKS.steady,
      CHECKS.bright
    ],
    h: 'Under Focus, choose AF-C and Tracking. Zoom to 85 mm. In mode M with Auto ISO, set f/2 and 1/500. Tap Kana when the walk begins, and press while the frame follows.'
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
    h: 'The bright photo of a normal bracket is wasted here. Set compensation to −2, so that Bracketing 2 EV reaches from the bright view to the room. Then join the photos.'
  }
];
