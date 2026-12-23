/* Unit 2: Exposure. How to write a lesson: docs/ADDING-CONTENT.md */

import { GOALS } from '../goals.js';
import { tip } from '../tip.js';

export default {
  title: 'Exposure',
  about: 'Aperture, shutter speed and ISO: how bright, and what each one does to the look.',
  lessons: [
    {
      id: 'stops',
      title: 'Stops: the currency of light',
      minutes: 4,
      cards: [
        `<p>Every exposure setting is marked in stops, so you can <b>trade</b> one for another. These are whole stops:</p><table class="stack"><thead><tr><th>Setting</th><th>More light</th><th>Less light</th></tr></thead><tbody><tr><td><b>Shutter</b></td><td>1/30, 1/60</td><td>1/125, 1/250, 1/500</td></tr><tr><td><b>Aperture</b></td><td>f/1.4, f/2, f/2.8</td><td>f/4, f/5.6, f/8, f/11</td></tr><tr><td><b>ISO</b></td><td>3200, 1600, 800</td><td>400, 200, 100</td></tr></tbody></table><p>Cameras move in <b>thirds of a stop</b>, so three clicks make one stop.</p>`,
        {
          w: 'cam',
          text: '<p>This photo is correct at f/2.8, 1/250, ISO 100. Close the aperture <b>three stops</b> to f/8, then use the shutter to win the light back.</p>',
          o: {
            scene: 'portrait',
            dials: ['A', 'T'],
            modes: false,
            cam: { mode: 'M', auto: false, N: 9, T: 24, S: 0, bias: 0, tripod: true },
            goal: {
              text: 'Same brightness, but at f/8.',
              checks: [
                ['Aperture f/8', x => x.r.N === 18],
                ['Meter at zero', x => Math.abs(x.r.off) <= 1]
              ],
              fail: x => 'Three stops less light through the lens needs three stops more time: 1/250, 1/125, 1/60, 1/30.'
            }
          }
        },
        `<p>Both photos are equally bright, yet they look different: the first has a soft background, the second shows the whole park. Photographers call these <b>equivalent exposures</b>. Choosing between them is the creative part.</p>`
      ],
      quiz: [
        [
          'f/4 at 1/250 is correct. What is the same brightness at f/2.8?',
          ['1/125', '1/500', '1/250'],
          1,
          'f/2.8 lets in one stop more, so cut the time in half: 1/500.'
        ],
        ['How many clicks of a dial make one stop?', ['1', '2', '3'], 2, 'The default step is one third of a stop.'],
        ['ISO 200 to ISO 1600 is how many stops?', ['2', '3', '8'], 1, '200, 400, 800, 1600: three doublings.']
      ],
      onCamera: 'Third-stop steps are the default. You can switch to half stops under Exposure step.',
      onPhone: 'If your phone has a Pro mode, set 1/125 at ISO 200, then 1/250 at ISO 400. They should match.'
    },
    {
      id: 'ap',
      title: 'Aperture: the hole in the lens',
      minutes: 4,
      cards: [
        { w: 'iris', text: '<p>The aperture is a ring of blades inside the lens. Drag the slider to open and close it.</p>' },
        `<p>The confusing part: a <b>small number is a big hole</b>. That is because the number is a fraction. f/2 means the opening is the focal length divided by 2, and f/16 is the focal length divided by 16.</p><ul><li><b>f/1.4 to f/2.8</b>: lots of light, soft background.</li><li><b>f/4 to f/5.6</b>: a balance.</li><li><b>f/8 to f/11</b>: less light, most things sharp.</li><li><b>f/16 and beyond</b>: the whole photo turns slightly soft again. This is <b>diffraction</b>.</li></ul>`,
        {
          w: 'cam',
          text: '<p>You are in <b>A</b>, aperture priority. You choose the f-number and the camera picks the shutter speed.</p>',
          o: {
            scene: 'portrait',
            dials: ['A'],
            modes: false,
            cam: { mode: 'A', N: 18, bias: 0 },
            goal: {
              text: 'Make Ella stand out from the park.',
              checks: [['Background melts away', x => x.r.N <= 6]],
              fail: x => 'Go to a smaller f-number, around f/2.'
            }
          }
        }
      ],
      quiz: [
        ['Which lets in the most light?', ['f/11', 'f/5.6', 'f/1.8'], 2, 'The smallest number is the widest opening.'],
        [
          'Why not use f/22 for maximum sharpness?',
          ['Diffraction softens the whole photo', 'Only a thin slice is in focus', 'It adds noise in the shadows'],
          0,
          'f/22 has plenty of depth, but most lenses are crispest around f/5.6 to f/8.'
        ],
        [
          'A lens marked “35mm f/1.8” means…',
          ['It always shoots at f/1.8, like a phone', 'f/1.8 is the widest it opens', 'It is at its sharpest at f/1.8'],
          1,
          'The number on the lens is its maximum aperture.'
        ]
      ],
      onCamera: 'With a kit zoom, the widest aperture shrinks as you zoom in: about f/3.5 when wide and f/5.6 when long.',
      onPhone: 'Most phones have a fixed aperture, so portrait mode paints the blur in software. Look closely at hair edges to spot it.'
    },
    {
      id: 'dof',
      title: 'Depth of field',
      minutes: 5,
      cards: [
        `<p><b>Depth of field</b> is the range of distances that looks sharp. It is a slab of space in front of you. Aperture is only one of the things that sets how thick it is.</p>`,
        { w: 'dof', text: '<p>Move each slider. The coloured band is what will look sharp.</p>' },
        `<p>For <b>more blur</b>: open the aperture, step closer, use a longer lens, or move the subject away from the background. That last one is free, and beginners forget it most.</p><p>For <b>more sharpness</b>: do the opposite.</p>`,
        {
          w: 'cam',
          text: '<p>The cup is nearest, then the old camera, then the flowers. Focus sits on the cup now. Get all three sharp: <b>tap</b> a better place to focus, then change the aperture.</p>',
          o: {
            scene: 'cafe',
            dials: ['A'],
            modes: false,
            tap: true,
            showAF: true,
            cam: { subj: 'camera', mode: 'A', N: 3, tripod: true, auto: false, S: 3, area: 'spot', fx: 0.72, fy: 0.81 },
            goal: {
              text: 'Deep focus: cup, camera and flowers all sharp.',
              checks: [
                ['Cup sharp', GOALS.at('cup', 1)],
                ['Old camera sharp', GOALS.at('camera', 1)],
                ['Flowers sharp', GOALS.at('flowers', 1)]
              ],
              fail: x =>
                x.at('camera') > 1 && x.r.N >= 21
                  ? 'Focus on the thing in the middle, the old camera. The sharp zone then reaches both ways.'
                  : 'Focus on the old camera and close the aperture further, to f/13 or f/16.'
            }
          }
        }
      ],
      quiz: [
        [
          'Which change gives a blurrier background?',
          ['Stepping back from the subject', 'Moving the subject away from the wall', 'Going from f/2 to f/8'],
          1,
          'Distance between subject and background matters as much as aperture.'
        ],
        [
          'Close-up photos of flowers have…',
          ['Very thin depth of field', 'Very deep depth of field', 'Depth like a landscape'],
          0,
          'The closer you focus, the thinner the sharp slab.'
        ],
        [
          'A group of three rows of people. Start around…',
          ['f/1.4 to f/2', 'f/5.6 to f/8', 'f/22, to be safe'],
          1,
          'You need enough depth to cover all three rows.'
        ]
      ],
      onCamera:
        'The screen may not show the final depth of field before you shoot. Put Aperture Preview on a custom key: while you hold it, the lens closes to the f-number you set.',
      onPhone: 'Put a toy 10 cm from your lens with a far background. Even a phone gives real blur that close.'
    },
    {
      id: 'fast',
      title: 'Fast shutter: freeze it',
      minutes: 4,
      cards: [
        `<p>Shutter speed is how long the sensor watches. In 1/1000 of a second a flying gull moves about 8 millimetres. In 1/30 it moves 27 centimetres, and the photo records all of it.</p><table class="stack"><thead><tr><th>Subject</th><th>Start at</th></tr></thead><tbody><tr><td>Person standing</td><td>1/125</td></tr><tr><td>Person walking</td><td>1/250</td></tr><tr><td>Children, pets, cycling</td><td>1/500 to 1/1000</td></tr><tr><td>Sport, dogs at full speed</td><td>1/1000 to 1/2000</td></tr><tr><td>Birds in flight</td><td>1/2000 or faster</td></tr></tbody></table>`,
        {
          w: 'cam',
          text: '<p>You are in <b>S</b>, shutter priority. Find the slowest speed that still freezes the gull. Shoot, then use <b>Zoom in</b> to check the edges.</p>',
          o: {
            scene: 'fox',
            dials: ['T'],
            modes: false,
            cam: { mode: 'S', T: 18, af: 'C' },
            goal: {
              text: 'Freeze the flying gull.',
              checks: [
                ['No movement blur', GOALS.frozen],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x => (GOALS.frozen(x) ? 'Sharp, but the camera ran out of light.' : 'Still smeared. Try 1/640 or faster.')
            }
          }
        },
        `<p>Speed costs light. As you went faster, the camera opened the aperture, then raised the ISO to compensate. In bright sun that is free. Indoors you pay in grain.</p>`
      ],
      quiz: [
        [
          'A child running in the park. Start at…',
          ['1/60 with SteadyShot on', '1/125 with SteadyShot on', '1/1000'],
          2,
          'Fast, unpredictable movement needs 1/500 to 1/1000.'
        ],
        [
          'You go from 1/250 to 1/1000. How much light did you lose?',
          ['One stop', 'Two stops', 'Four stops'],
          1,
          '1/250, 1/500, 1/1000: two halvings.'
        ],
        [
          'SteadyShot is on but the dog is blurred. Why?',
          ['SteadyShot needs a second to warm up', 'It steadies the camera, not the dog', 'The ISO was too low for SteadyShot'],
          1,
          'Stabilization fixes your shake. Only a faster shutter stops the subject.'
        ]
      ],
      onCamera: 'The mechanical shutter goes to 1/4000. The electronic shutter reaches 1/8000 but can bend fast subjects.',
      onPhone: 'Photograph a running tap in bright light, then at night. Your phone uses a slower shutter at night and the water smears.'
    },
    {
      id: 'slow',
      title: 'Slow shutter: let it flow',
      minutes: 5,
      cards: [
        `<p>Blur is not always a mistake. A long exposure turns waves into mist, cars into ribbons of light and crowds into ghosts, while everything still stays sharp.</p><p>The catch is that the camera must not move at all, so use a <b>tripod</b> or a solid surface, plus the self-timer so your finger does not shake it.</p>`,
        {
          w: 'cam',
          text: '<p>Turn the dial and watch the water: at <b>1/500</b> the drops stand still, at <b>1/8</b> it flows, at <b>1 second</b> it is silk. All three are good photos.</p><p>By day, one second is too bright even at f/22. So add an <b>ND filter</b>. It is sunglasses for the lens, and this one cuts six stops.</p>',
          o: {
            scene: 'falls',
            dials: ['T'],
            modes: false,
            toggles: ['tripod', 'nd'],
            cam: { mode: 'S', T: 27, auto: false, S: 0, ec: -3, tripod: false },
            goal: {
              text: 'Water like silk, sharp rocks.',
              checks: [
                ['1 second or longer', x => x.r.T <= 0],
                ['No camera shake', GOALS.steady],
                ['Not blown out', GOALS.bright]
              ],
              fail: x =>
                x.r.T > 0
                  ? 'Go slower, to 1 second or more.'
                  : !GOALS.steady(x)
                    ? 'The rocks are blurred too. Put the camera on the tripod.'
                    : x.c.nd
                      ? 'Too bright even with the filter. Go a little faster.'
                      : 'Too bright: the aperture cannot close any further. Add the ND filter.'
            }
          }
        },
        `<p>Rough guide: a waterfall keeps its shape at <b>1/15 to 1/4 second</b> and turns to silk at about <b>1 second</b>. Waves are slower: <b>1/4 to 1 second</b> keeps their texture, <b>4 to 30 seconds</b> makes them glassy. <b>5 to 20 seconds</b> catches whole car trails.</p>`
      ],
      quiz: [
        [
          'What does an ND filter do?',
          ['Blurs moving water by itself', 'Cuts the light so you can go slower', 'Removes reflections from the water'],
          1,
          'Neutral density: less light, same colours.'
        ],
        [
          'Your long exposure is sharp nowhere. Most likely…',
          ['The camera moved during the photo', 'The ISO was set too low', 'The white balance was wrong'],
          0,
          'Even pressing the button can shake it. Use the 2 second self-timer.'
        ],
        [
          'Which speed keeps some texture in moving water?',
          ['1/2 second', '20 seconds', '1/1000 second'],
          0,
          'Around half a second shows flow without losing all detail.'
        ]
      ],
      onCamera: 'Sony advises turning SteadyShot off when the camera is on a tripod.',
      onPhone:
        'iPhone: turn on Live Photo at a fountain, then choose Long Exposure from the Live menu. On other phones look for “light trails” or “silky water”.'
    },
    {
      id: 'shake',
      title: 'Handholding and SteadyShot',
      minutes: 4,
      cards: [
        `<p>Two different things blur a photo:</p><ul><li><b>Subject movement</b>: part of the picture is smeared.</li><li><b>Camera shake</b>: <em>everything</em> is smeared the same way.</li></ul><p>The old rule for avoiding shake is a shutter speed of at least <b>1 ÷ (focal length × 1.5)</b>. With a 50 mm lens on the a6700 that is about 1/80.</p>`,
        {
          w: 'cam',
          text: '<p>The a6700 moves its sensor to cancel your shake. Sony calls it <b>SteadyShot</b>. Switch it off and on, and find how slow you can go with it on.</p>',
          o: {
            scene: 'night',
            dials: ['T'],
            modes: false,
            toggles: ['stab'],
            cam: { mode: 'S', T: 9, stab: false, isoMax: 21 },
            goal: {
              text: 'A steady handheld shot at 1/15 or slower.',
              checks: [
                ['1/15 or slower', x => x.r.T <= 12],
                ['No shake', GOALS.steady],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x => (!GOALS.steady(x) ? 'Still shaking. Turn SteadyShot on, or go a little faster.' : 'Try a slower speed.')
            }
          }
        },
        `${tip('It has limits', 'SteadyShot is rated up to five stops, but real hands vary. It never helps with a moving subject. In a dim room with people, 1/125 with grain beats 1/15 without.')}`
      ],
      quiz: [
        [
          'The whole photo is blurred in one direction. That is…',
          ['Camera shake', 'Missed focus', 'Subject movement'],
          0,
          'Uniform smearing means the camera moved.'
        ],
        [
          'Safe handheld speed for an 85 mm lens without stabilization?',
          ['1/30 if you hold your breath', '1/60 or faster', '1/125 or faster'],
          2,
          '85 × 1.5 is about 128, so 1/125.'
        ],
        [
          'When does stabilization not help?',
          ['Photographing a building at dusk', 'Photographing dancers', 'Photographing a still life by a window'],
          1,
          'Dancers move. Only a fast shutter freezes them.'
        ]
      ],
      onCamera: 'MENU → Shooting → Image Stabilization → SteadyShot.',
      onPhone: 'In a dim room, take ten shots of a book spine and count the sharp ones. Then try again leaning on a wall.'
    },
    {
      id: 'iso',
      title: 'ISO and noise',
      minutes: 4,
      cards: [
        `<p>ISO does not add light. It <b>amplifies</b> what the sensor caught, along with the random specks called <b>noise</b>. So ISO is the setting you raise when aperture and shutter cannot give any more.</p><table class="stack"><thead><tr><th>ISO on the a6700</th><th>What to expect</th></tr></thead><tbody><tr><td>100 to 800</td><td>Clean</td></tr><tr><td>1600 to 3200</td><td>Light grain, very usable</td></tr><tr><td>6400 to 12800</td><td>Visible grain, fine for sharing</td></tr><tr><td>Above 12800</td><td>Only to save the moment</td></tr></tbody></table>`,
        {
          w: 'cam',
          text: '<p>A dim café, handheld. Turn ISO up and down, shoot, and <b>zoom in</b>. Find the highest ISO you are happy with.</p>',
          o: {
            scene: 'cafe',
            dials: ['A', 'S'],
            modes: false,
            cam: { mode: 'A', N: 13, auto: false, S: 21 },
            goal: {
              text: 'A clean, steady photo at ISO 1600 or lower.',
              checks: [
                ['ISO 1600 or lower', x => x.r.S <= 12],
                ['No shake', GOALS.steady],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x =>
                x.r.S > 12
                  ? 'Lower the ISO. Then open the aperture so the shutter does not get too slow.'
                  : 'The shutter got too slow. Open the aperture.'
            }
          }
        },
        `${tip('Sharp and grainy beats clean and blurred', 'Grain can be reduced later. Blur cannot be removed. And brightening a dark photo afterwards shows more noise than choosing the right ISO at the time.')}`
      ],
      quiz: [
        [
          'What does raising ISO do?',
          ['Lets more light through the lens', 'Amplifies the signal and the noise', 'Keeps the shutter open longer'],
          1,
          'Only aperture and shutter change the light itself.'
        ],
        [
          'At a dim birthday party your photos are blurred at ISO 400. You…',
          ['Raise ISO and use a faster shutter', 'Lower the ISO to 100', 'Close the aperture to f/16'],
          0,
          'Accept some grain to get a speed that freezes people.'
        ],
        ['Where is noise most visible?', ['In bright sky', 'In shadows', 'In white clothes'], 1, 'Shadows received the least light.']
      ],
      onCamera: 'ISO 100 to 32000, expandable to 50 and 102400. Press the right side of the control wheel for ISO.',
      onPhone: 'Take a night photo without night mode and zoom into the sky. That texture is noise plus noise reduction.'
    },
    {
      id: 'choose',
      title: 'Put it together',
      minutes: 5,
      cards: [
        `<p>Here is the order most photographers work in:</p><ol><li><b>Is anything moving?</b> Set a shutter speed that suits it.</li><li><b>How much should be sharp?</b> Set the aperture.</li><li><b>Is it bright enough?</b> If not, raise ISO. If ISO gets ugly, go back and compromise on 1 or 2.</li></ol>`,
        {
          w: 'cam',
          text: '<p>No help this time. Full manual, moving subject.</p>',
          o: {
            scene: 'fox',
            dials: ['A', 'T', 'S'],
            modes: false,
            cam: { mode: 'M', auto: false, N: 21, T: 12, S: 0, af: 'C' },
            goal: {
              text: 'Frozen gull, soft harbour, clean file.',
              checks: [
                ['Gull frozen', GOALS.frozen],
                ['f/4 or wider', x => x.r.N <= 12],
                ['ISO 800 or lower', x => x.r.S <= 9],
                ['Meter near zero', GOALS.bright]
              ],
              fail: x => (!GOALS.frozen(x) ? 'Start with the shutter: 1/1000.' : 'Now balance the meter with aperture and ISO.')
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Now the opposite problem: very little light and nothing moving.</p>',
          o: {
            scene: 'cafe',
            dials: ['A', 'T', 'S'],
            modes: false,
            toggles: ['tripod'],
            cam: { mode: 'M', auto: false, N: 15, T: 24, S: 0 },
            goal: {
              text: 'The cleanest possible photo of the café table.',
              checks: [
                ['ISO 200 or lower', x => x.r.S <= 3],
                ['No shake', GOALS.steady],
                ['Meter near zero', GOALS.bright]
              ],
              fail: x => 'Nothing moves here, so time is free. Use the tripod and a slow shutter.'
            }
          }
        }
      ],
      quiz: [
        [
          'Which question comes first?',
          ['Is anything moving?', 'Which ISO looks cleanest?', 'Is the white balance right?'],
          0,
          'Movement sets a hard limit on your shutter speed.'
        ],
        [
          'Night cityscape with a tripod. Best plan?',
          ['ISO 100, f/8, several seconds', 'ISO 12800, f/1.4, 1/250 second', 'ISO 100, f/8, 1/250 second'],
          0,
          'With no movement and a tripod, time is free, so keep ISO low.'
        ]
      ],
      onCamera: 'M with a fixed ISO suits steady light. When light keeps changing, let Auto ISO help.',
      onPhone: 'Before every phone photo today, say out loud: moving or still? One thing sharp, or everything?'
    }
  ]
};
