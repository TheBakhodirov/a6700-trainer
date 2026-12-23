/* Unit 6: Lenses and composition. How to write a lesson: docs/ADDING-CONTENT.md */

import { GOALS } from '../goals.js';
import { tip } from '../tip.js';

export default {
  title: 'Lenses and composition',
  about: 'Choose a view, then arrange the frame.',
  lessons: [
    {
      id: 'focal',
      title: 'Focal length and crop factor',
      minutes: 4,
      cards: [
        `<p><b>Focal length</b>, in millimetres, says how much a lens sees. Small numbers are wide. Big numbers are narrow and bring things closer.</p><p>The a6700’s sensor is smaller than “full frame”, so it sees a narrower slice. Multiply by <b>1.5</b> to compare with full-frame lenses and with phone specs.</p><table class="stack"><thead><tr><th>On the a6700</th><th>Looks like</th><th>Compare to</th></tr></thead><tbody><tr><td>16 mm</td><td>24 mm</td><td>Your phone’s main camera</td></tr><tr><td>35 mm</td><td>52 mm</td><td>Your phone at 2×</td></tr><tr><td>50 mm</td><td>75 mm</td><td>Your phone at 3×</td></tr><tr><td>200 mm</td><td>300 mm</td><td>Most phones cannot</td></tr></tbody></table>`,
        {
          w: 'cam',
          text: '<p>Zoom from one spot. You are cropping into the same view.</p>',
          o: { scene: 'night', dials: ['F'], modes: false, noShot: true, cam: { mode: 'A', N: 15, tripod: true, lens: 'zoom28' } }
        },
        `<p>Most phones quote full-frame equivalents. So when a phone says “1× is 24 mm”, you would need a <b>16 mm</b> lens on the a6700 to match it.</p>`
      ],
      quiz: [
        ['A 50 mm lens on the a6700 frames like…', ['33 mm', '50 mm', '75 mm'], 2, '50 × 1.5 = 75.'],
        ['Which lens matches a phone’s normal 24 mm view?', ['16 mm', '24 mm', '36 mm'], 0, '16 × 1.5 = 24.'],
        ['Best for a distant bird?', ['16 mm, for more sky', '35 mm, close to what you see', '350 mm'], 2, 'Long lenses magnify.']
      ],
      onCamera: 'E lenses are made for APS-C and FE lenses for full frame. Both fit and work on the a6700, and 1.5× applies to both.',
      onPhone: 'Check which zoom you use most in your gallery. It tells you which lens to buy first.'
    },
    {
      id: 'persp',
      title: 'Zoom with your feet',
      minutes: 4,
      cards: [
        `<p>Zooming and walking are <b>not</b> the same. Zooming crops. Walking changes how big near things look compared with far things, which is <b>perspective</b>.</p>`,
        {
          w: 'focal',
          text: '<p>The statue stays the same size. The photographer walks backwards while using a longer lens. Watch the trees and the path behind it.</p>'
        },
        `<ul><li><b>Close with a wide lens</b>: faces stretch, backgrounds shrink away. Energetic, but unflattering for portraits.</li><li><b>Far with a long lens</b>: flatter faces, backgrounds loom large. This is called compression.</li><li><b>50 to 85 mm on the a6700</b> is the comfortable portrait range.</li></ul>`
      ],
      quiz: [
        [
          'Why do wide close-up selfies stretch the nose?',
          ['Wide lenses are made with poorer glass', 'The nose is much closer than the ears', 'The shutter is too slow so close'],
          1,
          'At close distance small differences become large ratios.'
        ],
        [
          'You want mountains to look huge behind a friend. You…',
          ['Step back and use a long lens', 'Step closer with a wide lens', 'Stay there and use f/16'],
          0,
          'Distance plus a long lens enlarges the background relative to the friend.'
        ]
      ],
      onCamera:
        'With an 18-135 mm zoom you can try this comparison in five minutes. The Portrait walk in the Lens Lab shows it with real lenses.',
      onPhone: 'Photograph a friend at 1× up close, then at 3× from further back, keeping the head the same size.'
    },
    {
      id: 'thirds',
      title: 'Arrange the frame',
      minutes: 6,
      cards: [
        `<p>Composition is deciding <b>where things sit</b>. Three habits cover most photos:</p><ul><li><b>Rule of thirds</b>: put the subject on a third line, not dead centre.</li><li><b>Lead room</b>: leave space in the direction the subject looks or moves.</li><li><b>Level horizon</b>: and not through the middle, unless the reflection is the point.</li></ul>`,
        { w: 'frame', text: '<p>Drag the frame around the bay. Use the slider to zoom.</p>' },
        {
          w: 'upright',
          text: '<p>Buildings lean as soon as you tilt the camera up. Get the whole church into the frame, with upright walls.</p>'
        },
        `${tip('Then break them', 'Centre works for symmetry, for power and for simple shapes. The rule is only a cure for putting everything in the middle without thinking.')}`
      ],
      quiz: [
        [
          'A cyclist rides to the right. Leave more space…',
          ['On the left, behind them', 'On the right', 'Evenly on both sides'],
          1,
          'Give them somewhere to go.'
        ],
        [
          'When does a centred subject work well?',
          ['With symmetry', 'Only in square photos', 'Never, it is always a mistake'],
          0,
          'Symmetry and direct portraits suit the centre.'
        ],
        [
          'A tower leans backwards in your photo. What happened?',
          ['The lens was zoomed in too far', 'The camera was tilted up', 'The focus was on the doorway'],
          1,
          'Held level, the camera keeps walls upright. To get the top in, step back or zoom out, and crop later.'
        ]
      ],
      onCamera: 'MENU → Shooting → Shooting Display → Grid Line Display. The level is one of the DISP screens.',
      onPhone: 'Turn on the grid in your phone’s camera settings today and leave it on.'
    },
    {
      id: 'layers',
      title: 'Backgrounds, lines and layers',
      minutes: 3,
      cards: [
        `<p>Beginners look at the subject. Photographers look at <b>everything else</b>. Before you press the button:</p><ol><li><b>Run your eye around the edges.</b> Cut anything bright or distracting.</li><li><b>Check behind the head.</b> Move half a step so no pole grows out of it.</li><li><b>Look for lines.</b> Paths, rails and shadows should lead to the subject.</li><li><b>Add a layer.</b> Something soft in the foreground makes a flat photo feel deep.</li></ol>`,
        {
          w: 'cam',
          text: '<p>A soft edge in front, a soft harbour behind, a sharp gull between. Three layers make depth.</p>',
          o: {
            scene: 'fox',
            dials: ['A', 'F'],
            modes: false,
            cam: { mode: 'A', N: 21, af: 'C', f: 50, minT: 30 },
            goal: {
              text: 'Build three clear layers.',
              checks: [
                ['Blurred foreground and background', x => x.b.bg * 1080 > 12],
                ['Gull frozen', GOALS.frozen]
              ],
              fail: () => 'A wider aperture and a longer lens both separate the layers.'
            }
          }
        }
      ],
      quiz: [
        [
          'A lamp post seems to grow out of a head. Best fix?',
          ['Raise the shutter speed', 'Move half a step sideways', 'Turn on recognition'],
          1,
          'A small change of position fixes most backgrounds.'
        ],
        ['What does a blurred foreground add?', ['Noise', 'Depth', 'Sharpness'], 1, 'It gives the eye a near, middle and far.']
      ],
      onCamera: 'The viewfinder hides the outside world, which makes edge-checking easier than on a phone.',
      onPhone: 'Take ten photos through something: leaves, a doorway, a glass, a fence.'
    },
    {
      id: 'buy',
      title: 'Your first lens',
      minutes: 4,
      cards: [
        `<p>The lens shapes your photos more than the body does. Three sensible ways to start:</p><table class="stack"><thead><tr><th>Start</th><th>Example lenses</th><th>Suits you if</th></tr></thead><tbody><tr><td><b>Small and cheap</b></td><td>Sony E PZ 16-50 mm f/3.5-5.6 kit</td><td>You want to learn which focal lengths you like</td></tr><tr><td><b>One good zoom</b></td><td>Sigma 18-50 mm f/2.8, Tamron 17-70 mm f/2.8</td><td>You want one lens for nearly everything</td></tr><tr><td><b>One bright prime</b></td><td>Sigma 30 mm f/1.4, Sony E 35 mm f/1.8</td><td>You love blur, low light and simplicity</td></tr></tbody></table>`,
        {
          w: 'cam',
          text: '<p>Compare what each lens can do in a dim café.</p>',
          o: {
            scene: 'cafe',
            dials: ['A', 'F'],
            modes: false,
            noShot: true,
            lensUI: true,
            tap: true,
            showAF: true,
            cam: { mode: 'A', N: 3, f: 30, isoMax: 24 }
          }
        },
        `<ul><li><b>Do not buy three lenses at once.</b> Use one for a month and notice what it stops you doing.</li><li><b>Budget for the small things</b>: a V30 or faster SD card, a USB-C cable and charger if the box has none, a spare NP-FZ100 battery, a blower and a comfortable strap.</li><li><b>Used lenses</b> from a shop with returns are a good way to save.</li></ul><p>In the <a href="#lab-first">Lens Lab</a> you can answer six questions and get a suggestion, look through 25 real lenses, and <a href="#compare-s1850-t1770">compare two</a> of them.</p>`
      ],
      quiz: [
        [
          'Which lens gives the most background blur?',
          ['16-50 mm f/3.5-5.6', '30 mm f/1.4', 'They are equal'],
          1,
          'f/1.4 opens far wider.'
        ],
        [
          'A “prime” lens…',
          ['Has one fixed focal length', 'Is the maker’s best lens', 'Needs bright light'],
          0,
          'No zoom, often brighter and lighter.'
        ],
        [
          'Best way to choose a second lens?',
          ['Buy the one your favourite reviewer uses', 'Notice what your first lens could not do', 'Buy the longest zoom you can afford'],
          1,
          'Let your own photos tell you.'
        ]
      ],
      onCamera: 'The a6700 stabilizes every lens you attach, including old and cheap ones.',
      onPhone: 'Use only 1× for a week, then only 2× or 3× for a week. Which did you prefer?'
    }
  ]
};
