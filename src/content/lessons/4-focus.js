/* Unit 4: Focus. How to write a lesson: docs/ADDING-CONTENT.md */

import { GOALS } from '../goals.js';
import { tip } from '../tip.js';

export default {
  title: 'Focus',
  about: 'Put sharpness exactly where you want it, even when the subject moves.',
  lessons: [
    {
      id: 'plane',
      title: 'Choose what is sharp',
      minutes: 4,
      cards: [
        `<p>Focus is a <b>distance</b>. Everything at that distance is sharp, and things get softer as they move nearer or further. Viewers look at the sharpest thing first, so focus tells them what the photo is about.</p>`,
        {
          w: 'cam',
          text: '<p>Same table, same settings, four different photos. <b>Tap</b> the cup, the old camera, the flowers and the candle.</p>',
          o: {
            scene: 'cafe',
            dials: ['A'],
            modes: false,
            tap: true,
            showAF: true,
            cam: { subj: 'flowers', mode: 'A', N: 3, area: 'spot', fx: 0.7, fy: 0.82, isoMax: 18 },
            goal: {
              text: 'Make the flowers the hero.',
              checks: [
                ['Flowers sharp', GOALS.at('flowers')],
                ['Soft foreground (f/2.8 or wider)', x => x.r.N <= 9]
              ],
              fail: x =>
                x.at('flowers') >= 3
                  ? 'Tap the flower heads, upper right.'
                  : 'The flowers are sharp. Now open the aperture so the rest goes soft.'
            }
          }
        },
        `${tip('For people and animals', 'Focus on the eye nearest to you. If the eye is soft, the portrait feels wrong even when everything else is perfect.')}`
      ],
      quiz: [
        [
          'Focus is best described as…',
          ['A distance', 'A spot on the screen', 'A kind of brightness'],
          0,
          'One distance is perfectly sharp.'
        ],
        [
          'In a portrait at f/1.8, focus on…',
          ['The tip of the nose', 'The nearest eye', 'The edge of the shoulder'],
          1,
          'At f/1.8 the depth can be only a few centimetres.'
        ]
      ],
      onCamera:
        'Tap to focus works as on your phone: turn Touch Operation on, then set Touch Func. in Shooting to Touch Focus under Touch Panel Settings.',
      onPhone: 'Tap different objects at different distances, close up, and watch the blur move.'
    },
    {
      id: 'afsc',
      title: 'AF-S or AF-C',
      minutes: 5,
      cards: [
        `<p><b>AF-S</b> (single) finds focus once and <b>locks</b>. <b>AF-C</b> (continuous) keeps <b>re-focusing</b> while you hold the button.</p>`,
        { w: 'afdemo', text: '<p>The gull flies at you. Hold the shutter button and watch each mode.</p>' },
        {
          w: 'cam',
          text: '<p>Now take the photo yourself. The gull keeps moving after focus locks.</p>',
          o: {
            scene: 'fox',
            dials: ['T'],
            modes: false,
            toggles: ['afc'],
            showAF: true,
            cam: { mode: 'S', T: 30, af: 'S', f: 135 },
            goal: {
              text: 'A gull that is truly in focus.',
              checks: [
                ['Sharp on the eye', GOALS.sharp],
                ['Frozen', GOALS.frozen]
              ],
              fail: x =>
                !GOALS.sharp(x) ? 'AF-S locked and the gull moved on. Switch to AF-C.' : 'Focus is good. Now go faster on the shutter.'
            }
          }
        },
        `<p>Simple rule: <b>alive or moving, use AF-C. Still, use AF-S.</b> Many a6700 owners leave AF-C on all the time because the camera is so good at it.</p>`
      ],
      quiz: [
        ['A friend walking towards you. Use…', ['AF-S', 'AF-C', 'Manual focus'], 1, 'The distance keeps changing, so focus must keep up.'],
        [
          'What does AF-S do after it focuses?',
          ['Locks', 'Keeps adjusting', 'Switches off'],
          0,
          'If the subject then moves, it goes soft.'
        ],
        [
          'Landscape on a tripod. AF-S is fine because…',
          ['The distance does not change', 'It also measures the light', 'It lets in more light'],
          0,
          'Nothing moves, so locking is what you want.'
        ]
      ],
      onCamera: 'MENU → Focus → AF/MF → Focus Mode. It is also in the Fn menu.',
      onPhone: 'Have someone walk towards you while you hold burst. Check which frames are sharp.'
    },
    {
      id: 'area',
      title: 'Focus areas',
      minutes: 4,
      cards: [
        `<p>The focus area tells the camera <b>where to look</b>.</p><table class="stack"><thead><tr><th>Area</th><th>Behaviour</th><th>Use it when</th></tr></thead><tbody><tr><td><b>Wide</b></td><td>Searches the whole frame</td><td>One clear subject, or recognition is on</td></tr><tr><td><b>Zone</b></td><td>Searches a block you place</td><td>The subject stays in one part of the frame</td></tr><tr><td><b>Spot S, M, L</b></td><td>One small box you place</td><td>Precise work, shooting past leaves or fences</td></tr><tr><td><b>Expand Spot</b></td><td>A spot with helpers around it</td><td>Small moving subjects</td></tr><tr><td><b>Tracking</b></td><td>Starts where you point, then follows</td><td>Anything that moves (AF-C only)</td></tr></tbody></table>`,
        {
          w: 'cam',
          text: '<p>Recognition is off, so <b>Wide</b> grabs the wrong thing. Take control: switch to <b>Spot</b> and tap your target.</p>',
          o: {
            scene: 'cafe',
            dials: ['A'],
            modes: false,
            focusUI: true,
            cam: { subj: 'camera', mode: 'A', N: 3, area: 'wide', eye: false },
            goal: {
              text: 'Focus on the old camera’s lens.',
              checks: [
                ['Sharp on the camera', GOALS.at('camera')],
                ['Wide aperture', x => x.r.N <= 9]
              ],
              fail: () => 'Choose Spot, then tap the front of the old camera.'
            }
          }
        },
        `<p>A fence, a branch or a glass in front of your subject is where Wide fails and Spot wins.</p>`,
        {
          w: 'cam',
          text: '<p>Now something that moves. The gull never stays in one place. Switch to <b>AF-C</b>, choose <b>Tracking</b> and tap the gull. The focus frame follows it through the photo.</p>',
          o: {
            scene: 'fox',
            live: true,
            dials: [],
            modes: false,
            focusUI: true,
            cam: { mode: 'S', T: 33, f: 70, af: 'S', area: 'wide', eye: false },
            goal: {
              text: 'The gull sharp in flight, with Tracking.',
              checks: [
                ['Tracking follows the gull', GOALS.tracks],
                ['Sharp on the eye', GOALS.sharp]
              ],
              fail: x =>
                x.c.af !== 'C'
                  ? 'Tracking stays grey while the camera is on AF-S. Choose AF-C first.'
                  : x.c.area !== 'track'
                    ? 'Choose Tracking, then tap the gull.'
                    : x.c.track === 'lost'
                      ? 'The gull has left the photo. Wait until it comes back, and tap once more.'
                      : 'Tap the gull first. Press while the frame is green and follows.'
            }
          }
        }
      ],
      quiz: [
        [
          'You are shooting through leaves at a bird. Best area?',
          ['Wide, so it can find the bird', 'Spot', 'Zone, placed over the leaves'],
          1,
          'A small spot fits between the leaves.'
        ],
        ['Tracking needs which focus mode?', ['AF-C', 'AF-S', 'Manual'], 0, 'It follows, so focus must be continuous.'],
        [
          'Wide with no recognition tends to pick…',
          ['The nearest or most contrasty thing', 'The person you are thinking of', 'The furthest thing in the scene'],
          0,
          'It cannot know what you care about.'
        ],
        [
          'How does Tracking begin on the camera?',
          ['You choose the subject in the menu', 'You half-press with the frame on it', 'You press the shutter button twice'],
          1,
          'It follows what is in the frame at that moment, as long as that stays in the photo.'
        ]
      ],
      onCamera: 'Focus Area is on the C2 button by default.',
      onPhone: 'Find a scene with something close in front. Notice when your phone focuses on the wrong layer, then tap to fix it.'
    },
    {
      id: 'eye',
      title: 'Subject recognition',
      minutes: 4,
      cards: [
        `<p>The a6700 has a separate AI chip that recognises <b>people, animals, birds, insects, cars and trains, and airplanes</b>. It finds the subject, then the head, then the eye.</p>`,
        {
          w: 'cam',
          text: '<p>Turn recognition on and watch the focus box jump to Ella’s eye.</p>',
          o: {
            scene: 'portrait',
            dials: ['A'],
            modes: false,
            toggles: ['eye'],
            showAF: true,
            cam: { mode: 'A', N: 3, eye: false, bias: 0 },
            goal: {
              text: 'A sharp eye at f/2 or wider.',
              checks: [
                ['Sharp', GOALS.sharp],
                ['f/2 or wider', x => x.r.N <= 6]
              ],
              fail: x => (GOALS.sharp(x) ? 'Now open the aperture.' : 'Turn subject recognition on.')
            }
          }
        },
        `<ul><li><b>Pick the right target.</b> Set to Human, it will not look for a bird’s eye.</li><li><b>Pair it with AF-C and Wide or Zone</b>, and let it follow.</li><li><b>If it grabs the wrong person</b>, use Zone or Spot to point it at the right one.</li></ul>`
      ],
      quiz: [
        [
          'Photographing a cat with the target set to Human. What happens?',
          ['It finds the cat’s eyes just as reliably', 'Recognition does not look for the cat', 'The camera refuses to take a photo'],
          1,
          'Change Recognition Target to Animal.'
        ],
        [
          'Best partner for recognition on moving subjects?',
          ['AF-C', 'Manual focus', 'AF-S'],
          0,
          'Recognition finds the eye and AF-C keeps following it.'
        ]
      ],
      onCamera: 'MENU → Focus → Subject Recognition → Recognition Target. Put it in the Fn menu.',
      onPhone: 'Your phone does this with faces. Try it on a pet, a toy and a statue to see where it fails.'
    },
    {
      id: 'mf',
      title: 'Manual focus, peaking and AF-ON',
      minutes: 4,
      cards: [
        `<p>Autofocus struggles with stars, glass, fences, fog and extreme close-ups. Then you turn the ring yourself, with two helpers:</p><ul><li><b>Peaking</b> outlines sharp edges in colour.</li><li><b>The focus magnifier</b> enlarges a small area.</li></ul>`,
        {
          w: 'cam',
          text: '<p>Turn the focus ring until the red outlines sit on the old camera.</p>',
          o: {
            scene: 'cafe',
            dials: ['MF', 'A'],
            modes: false,
            toggles: ['peak'],
            cam: { subj: 'camera', mode: 'A', N: 3, af: 'M', mf: 0.3, peak: true },
            goal: {
              text: 'Manually focus on the old camera.',
              checks: [['Sharp on the camera', GOALS.at('camera')]],
              fail: x => (x.b.fo.q > x.b.qs ? 'Too near. Turn towards a longer distance.' : 'Too far. Turn towards a shorter distance.')
            }
          }
        },
        `<p><b>Back-button focus</b> separates the two jobs. Set <b>AF w/ Shutter</b> to Off, and only <b>AF-ON</b> focuses. Hold it to track, let go to lock. Many wildlife photographers love it. Try it after a few weeks, not on day one.</p>`
      ],
      quiz: [
        [
          'Peaking shows…',
          ['Areas that are too bright', 'Sharp edges', 'Faces and eyes'],
          1,
          'Zebra is for brightness. Peaking is for focus.'
        ],
        [
          'How do you focus on stars?',
          ['AF-C with the focus area set to Wide', 'Manual focus with the magnifier', 'Recognition set to Airplane'],
          1,
          'There is too little contrast for autofocus.'
        ]
      ],
      onCamera: 'MENU → Focus → Peaking Display. DMF mode lets you fine-tune by hand after autofocus.',
      onPhone: 'In a Pro mode, choose MF and drag the slider on a close object. Many phones show peaking as well.'
    },
    {
      id: 'blur',
      title: 'Why is my photo blurry?',
      minutes: 5,
      cards: [
        `<p>There are only three common causes, and the photo tells you which:</p><ul><li><b>Something else is sharp</b>: focus missed.</li><li><b>Everything is smeared the same way</b>: camera shake.</li><li><b>Only the moving thing is smeared</b>: the shutter was too slow for it.</li></ul>`,
        { w: 'blurquiz', text: '<p>Read three real failures.</p>' },
        `<table class="stack"><thead><tr><th>Cause</th><th>Fix</th></tr></thead><tbody><tr><td>Missed focus</td><td>AF-C, recognition on, or place a Spot. At very wide apertures stop down a little.</td></tr><tr><td>Camera shake</td><td>Faster shutter, SteadyShot, lean on something, tripod</td></tr><tr><td>Subject movement</td><td>Faster shutter. Raise ISO to pay for it.</td></tr></tbody></table>`
      ],
      quiz: [
        [
          'The background is crisp, the child is smeared. Fix?',
          ['A faster shutter', 'SteadyShot, or a tripod', 'A lower ISO'],
          0,
          'Only the subject moved.'
        ],
        [
          'The fence is sharp and the face behind is soft. Fix?',
          ['A much faster shutter speed', 'A better focus point', 'A tripod or a wall to lean on'],
          1,
          'Focus landed on the wrong distance.'
        ],
        [
          'Lights have become little squiggles. That is…',
          ['Camera shake', 'Missed focus', 'High ISO noise'],
          0,
          'Points of light draw the path your hands took.'
        ]
      ],
      onCamera:
        'In playback, press AF-ON to enlarge and turn the control wheel to zoom. Turn a dial to compare the same spot on the next photo. Check the eye while you can still reshoot.',
      onPhone: 'Find five blurry photos in your gallery and name the cause of each.'
    }
  ]
};
