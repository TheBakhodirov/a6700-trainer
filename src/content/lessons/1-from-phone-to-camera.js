/* Unit 1: From phone to camera. How to write a lesson: docs/ADDING-CONTENT.md */

import { GOALS } from '../goals.js';
import { tip } from '../tip.js';

export default {
  title: 'From phone to camera',
  about: 'What changes when the phone stops deciding for you.',
  lessons: [
    {
      id: 'why',
      title: 'Why a camera feels different',
      minutes: 4,
      cards: [
        `<p>Your phone takes several frames in one press, then blends, brightens and sharpens them before you see anything. It is very good at guessing.</p><p>A camera mostly records <b>one real moment with the settings you chose</b>. It looks worse when you choose badly and far better when you choose well. That is the whole trade.</p>`,
        {
          w: 'crop',
          text: `<p>The biggest physical difference is the <b>sensor</b>, the chip that catches light. The a6700 uses an <b>APS-C</b> sensor, 23.3 × 15.5 mm. That is about five times the area of a typical main phone sensor, so each photo starts with much more light.</p>`
        },
        `<p>More light gives you three things a phone has to fake:</p><ul><li><b>Real background blur</b> that gets hair and glass edges right.</li><li><b>Cleaner photos in dim places</b>, with fine detail instead of smeared detail.</li><li><b>Room to edit</b>, because a RAW file keeps far more information.</li></ul>${tip('What carries over', 'Your eye. Noticing light, waiting for the moment and choosing an angle are the hard parts, and phone photography already trains them.')}`
      ],
      quiz: [
        [
          'Why does a larger sensor help most in dim light?',
          [
            'Its extra megapixels record more detail in the dark',
            'It collects more light in total',
            'Its faster processor removes the noise'
          ],
          1,
          'A bigger surface catches more light in the same time, so there is less noise.'
        ],
        [
          'What does a phone usually do that a camera does not?',
          ['Blend several frames into one photo', 'Use a fixed focal length', 'Record the colour of the light'],
          0,
          'Phones rely on multi-frame processing. A camera normally records a single exposure.'
        ]
      ],
      onCamera: 'APS-C, 26 megapixels. You will also see it called “crop sensor”.',
      onPhone:
        'Photograph the same mug in window light and in a dim corner. Zoom right in on both. The mush in the dim one is noise reduction.'
    },
    {
      id: 'press',
      title: 'The two-stage shutter button',
      minutes: 3,
      cards: [
        `<p>On a phone you tap and the photo happens. A camera button has <b>two stops</b>:</p><ol><li><b>Half-press</b>: the camera focuses and measures the light.</li><li><b>Full press</b>: it takes the photo.</li></ol><p>Rest at the half-press, wait for the green focus box, then squeeze the rest of the way. Stabbing the button shakes the camera and skips focus.</p>`,
        {
          w: 'halfpress',
          goal: 1,
          text: `<p>Try the rhythm. <b>Press and hold</b> the button: that is the half-press. Wait for the green box, then <b>slide your finger down</b> for the full press. If you let go early, no photo is taken.</p>`
        },
        `${tip('On the real camera', 'You do not slide. You press the same button a little harder, and your fingertip feels the first stop.')}<p>How you hold it matters too. Right hand on the grip, <b>left hand under the lens</b>, elbows against your ribs, eye to the viewfinder. Your head becomes a third point of support, which phones never give you.</p>`
      ],
      quiz: [
        [
          'What does a half-press do?',
          ['Takes a quick test photo', 'Focuses and measures light', 'Opens the menu'],
          1,
          'Half-press prepares the shot. Full press takes it.'
        ],
        [
          'Where should your left hand go?',
          ['On the left edge of the screen', 'Under the lens', 'In your pocket'],
          1,
          'Supporting the lens from below steadies the heaviest part.'
        ],
        [
          'The box is green, but the moment is gone. What now?',
          ['Let go without pressing further', 'Press all the way anyway', 'Switch the camera off'],
          0,
          'Letting go of a half-press cancels it. Nothing is saved.'
        ]
      ],
      onCamera: 'In AF-S the green dot at the lower left lights when focus is locked. In AF-C it follows the subject and does not beep.',
      onPhone: 'Hold your phone with both hands, elbows in, and press the volume button. Compare with a one-handed tap in a dark room.'
    },
    {
      id: 'one',
      title: 'Exposure is just brightness',
      minutes: 3,
      cards: [
        `<p><b>Exposure</b> means how much light ended up in the photo. Too much and bright areas turn pure white. Too little and shadows sink to black.</p><p>Photographers count light in <b>stops</b>. One stop brighter is <b>twice</b> the light. One stop darker is <b>half</b>.</p>`,
        {
          w: 'cam',
          text: '<p>This dial is <b>exposure compensation</b>, like the sun icon on your phone. The bright window made the camera darken the whole photo. Turn the dial until every leaf is easy to see.</p>',
          o: {
            scene: 'window',
            dials: ['EC'],
            modes: false,
            toggles: ['hist'],
            cam: { mode: 'A', N: 9, ec: 0 },
            goal: {
              text: 'The plant is too dark against the window. Brighten it.',
              checks: [['Bright plant', GOALS.bright]],
              fail: x =>
                x.r.off < 0
                  ? 'The leaves are still too dark. Turn further to plus.'
                  : 'Too far. The leaves lose their colour. Turn back a little.'
            }
          }
        },
        `<p>You just overruled the camera, and that is normal. The camera measures light but does not know <b>what matters to you</b> in the picture. Here it was the plant, so the garden outside may turn white.</p>`
      ],
      quiz: [
        [
          'How much more light is “one stop brighter”?',
          ['10% more', 'Twice as much', 'A third more'],
          1,
          'Every stop doubles or halves the light.'
        ],
        [
          'A face looks too dark against a bright window. You…',
          ['Dial exposure compensation up', 'Dial exposure compensation down', 'Focus on the window instead of the face'],
          0,
          'The bright window fooled the meter. Plus compensation lifts the face.'
        ]
      ],
      onCamera: 'Press the bottom of the control wheel for exposure compensation. The range is ±5 stops in third-stop steps.',
      onPhone: 'Tap a face in front of a window, then drag the brightness slider until the face looks right. That is +1 or +2 stops.'
    },
    {
      id: 'tri',
      title: 'Meet the three dials',
      minutes: 5,
      cards: [
        `<p>Three settings control exposure, and each one also changes how the photo <b>looks</b>.</p><table class="stack"><thead><tr><th>Setting</th><th>It is</th><th>It also changes</th></tr></thead><tbody><tr><td><b>Aperture</b></td><td>The size of the hole in the lens</td><td>How blurred the background is</td></tr><tr><td><b>Shutter speed</b></td><td>How long the sensor sees light</td><td>Whether movement freezes or streaks</td></tr><tr><td><b>ISO</b></td><td>How much the signal is boosted</td><td>How grainy the photo is</td></tr></tbody></table>`,
        {
          w: 'cam',
          text: '<p>All three are yours here. Turn each dial to both ends and watch <b>what else</b> changes besides brightness. Then bring the meter back near zero.</p>',
          o: {
            scene: 'fox',
            dials: ['A', 'T', 'S'],
            modes: false,
            cam: { mode: 'M', auto: false, N: 9, T: 21, S: 6, af: 'C' },
            goal: {
              text: 'Take one correctly bright photo in full manual.',
              checks: [['Meter within ⅔ stop of zero', GOALS.bright]],
              fail: x => (x.r.off > 0 ? 'Too bright. Turn any one dial to let in less.' : 'Too dark. Turn any one dial to let in more.')
            }
          }
        },
        `${tip('How to think about it', 'First ask what the photo needs: a blurred background, frozen action, or a clean file. Set that dial first and let the other two pay for it.')}`
      ],
      quiz: [
        ['Which setting blurs the background?', ['Aperture', 'Shutter speed', 'ISO'], 0, 'A wide aperture gives a thin zone of sharpness.'],
        ['Which setting freezes a running dog?', ['Aperture', 'Shutter speed', 'ISO'], 1, 'A short exposure leaves no time for movement.'],
        [
          'Which setting adds grain when you raise it?',
          ['Aperture', 'Shutter speed', 'ISO'],
          2,
          'ISO boosts the signal and the noise together.'
        ]
      ],
      onCamera: 'In M, the front and rear dials change aperture and shutter speed.',
      onPhone: 'Open a photo in your gallery and look at its details. Your phone recorded all three numbers.'
    }
  ]
};
