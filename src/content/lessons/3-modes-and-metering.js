/* Unit 3: Modes and metering. How to write a lesson: docs/ADDING-CONTENT.md */

import { GOALS } from '../goals.js';
import { tip } from '../tip.js';

export default {
  title: 'Modes and metering',
  about: 'Share the work with the camera, and know when to overrule it.',
  lessons: [
    {
      id: 'pasm',
      title: 'The mode dial: P, A, S, M',
      minutes: 4,
      cards: [
        `<p>The mode dial decides who does what.</p><table class="stack"><thead><tr><th>Mode</th><th>You set</th><th>Camera sets</th><th>Good for</th></tr></thead><tbody><tr><td><b>Auto</b></td><td>Nothing</td><td>Everything</td><td>Handing it to a friend</td></tr><tr><td><b>P</b></td><td>ISO, compensation</td><td>Aperture and shutter</td><td>Quick snaps</td></tr><tr><td><b>A</b></td><td>Aperture</td><td>Shutter</td><td>Most photos</td></tr><tr><td><b>S</b></td><td>Shutter</td><td>Aperture</td><td>Movement</td></tr><tr><td><b>M</b></td><td>Both</td><td>Nothing, or just ISO</td><td>Night, studio, steady light</td></tr></tbody></table><p>The dial also has <b>1, 2 and 3</b>. They recall complete setups you saved yourself.</p>`,
        {
          w: 'cam',
          text: '<p>Turn the mode dial and watch which dials lock. Green numbers are chosen by the camera.</p>',
          o: {
            scene: 'portrait',
            dials: ['A', 'T', 'S'],
            cam: { mode: 'P', bias: 0 },
            goal: {
              text: 'Use the mode that lets you pick f/2 directly while the camera handles the shutter.',
              checks: [
                ['Right mode', x => x.c.mode === 'A'],
                ['f/2', x => x.r.N === 6]
              ],
              fail: () => 'You want control of the aperture only.'
            }
          }
        },
        `${tip('A and S are not beginner modes', 'Many professionals use aperture priority most of the day. Manual is a tool for particular situations, not a graduation.')}`
      ],
      quiz: [
        ['In S mode you choose…', ['The shutter speed', 'The scene type', 'The sharpness of the JPEG'], 0, 'S is shutter priority.'],
        [
          'Which mode for a blurred background with least effort?',
          ['A', 'S', 'Auto'],
          0,
          'Aperture priority gives you the f-number directly.'
        ],
        [
          'What do 1, 2 and 3 on the mode dial do?',
          ['Set the burst speed, slow to fast', 'Recall your saved setups', 'Zoom in one, two or three times'],
          1,
          'Save them with Camera Set. Memory.'
        ]
      ],
      onCamera: 'A second ring under the mode dial switches between photo, movie and S&Q (slow and quick motion).',
      onPhone: 'Your phone lives in Auto. Look for Pro or Manual mode, or a free manual camera app, to practise S and M.'
    },
    {
      id: 'amode',
      title: 'Your everyday setup: A plus Auto ISO',
      minutes: 4,
      cards: [
        `<p>If you learn one setup, learn this: <b>A mode, Auto ISO, and a minimum shutter speed</b>.</p><ol><li>You pick the aperture.</li><li>The camera picks the shutter speed.</li><li>If that would get too slow, it raises ISO instead.</li></ol>`,
        {
          w: 'cam',
          text: '<p>Change the aperture and watch the camera juggle. When the shutter hits its safe limit, ISO starts to climb.</p>',
          o: {
            scene: 'cafe',
            dials: ['A', 'S'],
            modes: false,
            cam: { mode: 'A', N: 18, auto: true },
            goal: {
              text: 'Keep Auto ISO at 1600 or lower by using the aperture.',
              checks: [
                ['ISO 1600 or lower', x => x.c.auto && x.r.S <= 12],
                ['Correct brightness', GOALS.bright]
              ],
              fail: () => 'Open the aperture so the camera needs less ISO.'
            }
          }
        },
        `<p>The setting is called <b>ISO AUTO Min. SS</b>. “Standard” follows your focal length. For people, set it to <b>1/125</b> or <b>1/250</b> so they stay sharp.</p><p>Auto ISO also has a ceiling, <b>ISO AUTO Maximum</b>. It starts at 6400. Raise it to 12800 if your photos in dim rooms come out too dark or too slow. A different item, ISO Range Limit, only limits the values you pick by hand.</p>`
      ],
      quiz: [
        [
          'In A mode with Auto ISO, what happens in dim light?',
          [
            'The shutter slows to a limit, then ISO rises',
            'The aperture opens by itself to help',
            'ISO rises and the shutter never changes'
          ],
          0,
          'That is what the minimum shutter speed is for.'
        ],
        ['Photographing people indoors, a good minimum shutter is…', ['1/15', '1/125', '1/4000'], 1, 'Fast enough for people who fidget.']
      ],
      onCamera:
        'Speed: MENU → Exposure/Color → Exposure → ISO AUTO Min. SS. Ceiling: ISO → ISO AUTO → press right on the control wheel → ISO AUTO Maximum.',
      onPhone: 'Your phone runs a hidden version of this. Compare the shutter speed in photo details for day and night shots.'
    },
    {
      id: 'smode',
      title: 'When movement leads: S mode',
      minutes: 3,
      cards: [
        `<p>Use <b>S</b> when time matters more than blur: sport, pets, water, panning. You set the speed, and the camera opens or closes the lens to match.</p><p>Watch for a <b>blinking aperture</b>. It means the lens cannot open or close any further, and the photo will come out too dark or too bright.</p>`,
        {
          w: 'cam',
          text: '<p>ISO is fixed at 100. Find the fastest speed the lens can support before the number blinks.</p>',
          o: {
            scene: 'fox',
            dials: ['T', 'S'],
            modes: false,
            cam: { mode: 'S', T: 36, auto: false, S: 0, af: 'C', lens: 'kit' },
            goal: {
              text: 'Freeze the gull with a kit zoom. You may need more ISO.',
              checks: [
                ['Gull frozen', GOALS.frozen],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x => (GOALS.bright(x) ? 'Bright enough, but too slow.' : 'The lens is wide open and it is still dark. Raise ISO.')
            }
          }
        }
      ],
      quiz: [
        [
          'The aperture value blinks in S mode. It means…',
          ['The lens has not found focus yet', 'The exposure is out of range', 'SteadyShot cannot keep up'],
          1,
          'Change the shutter speed or ISO.'
        ],
        ['Best mode for silky water on a tripod?', ['S', 'P', 'Auto'], 0, 'Choose the time directly.']
      ],
      onCamera: 'With Auto ISO on, S mode changes ISO as well, so blinking is rarer.',
      onPhone: 'Film a fan in slow motion and in normal video. Slow motion uses a much faster shutter, so the blades look crisp.'
    },
    {
      id: 'meter',
      title: 'Metering and compensation',
      minutes: 5,
      cards: [
        {
          w: 'cam',
          text: '<p>The camera’s meter assumes the world averages out to <b>middle grey</b>. Usually that works. Two kinds of scene fool it:</p><ul><li><b>Bright scenes</b> such as snow, beaches and backlight come out <b>too dark</b>. Dial <b>plus</b>.</li><li><b>Dark scenes</b> such as night streets, stages and black dogs come out <b>too bright</b>. Dial <b>minus</b>.</li></ul><p>Remember: <b>white needs plus, black needs minus</b>.</p>',
          o: {
            scene: 'snow',
            dials: ['EC'],
            modes: false,
            cam: { mode: 'A', N: 9 },
            goal: {
              text: 'The snow came out grey. Make it white again.',
              checks: [['White snow, with detail', x => Math.abs(x.r.off) <= 1]],
              fail: x =>
                x.r.off < 0 ? 'The snow is still grey. Turn further to plus.' : 'Too far. The snow has lost its detail. Turn back a little.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>The meter sees a dark street and tries to turn night into day. Bring the mood back.</p>',
          o: {
            scene: 'night',
            dials: ['EC'],
            modes: false,
            cam: { mode: 'A', N: 6, bias: -5, isoMax: 21 },
            goal: {
              text: 'Make night look like night.',
              checks: [['Dark but readable', x => Math.abs(x.r.off) <= 2]],
              fail: x => (x.r.off > 0 ? 'Still too bright. Go further to the minus side.' : 'Too far. The street is sinking into black.')
            }
          }
        },
        `<p><b>Metering modes</b> change which part of the frame is measured. <b>Multi</b> is right nearly always and favours faces. <b>Spot</b> measures one small circle, good for a singer on a dark stage. <b>Highlight</b> protects the brightest areas.</p>`,
        {
          w: 'cam',
          text: '<p>Choose Spot: the circle reads the window, and the room goes dark. Now tap the pot.</p>',
          o: {
            scene: 'window',
            dials: [],
            modes: false,
            tap: true,
            meters: ['multi', 'spot', 'highlight'],
            cam: { subj: 'plant', mode: 'A', N: 12 },
            goal: {
              text: 'Let the camera measure the plant, not the window.',
              checks: [
                ['Spot metering', x => x.c.meter === 'spot'],
                ['Plant bright enough', GOALS.bright],
                ['Plant sharp', GOALS.at('plant')]
              ],
              fail: x =>
                x.c.meter === 'multi'
                  ? 'Multi counts the bright window as well. Choose Spot.'
                  : x.c.meter === 'highlight'
                    ? 'Highlight saved the white curtains, not the plant. Choose Spot.'
                    : GOALS.bright(x)
                      ? 'Bright enough, but the focus is behind the plant. Tap the pot.'
                      : `The circle reads something ${x.r.off < 0 ? 'bright' : 'dark'}. Tap the middle of the pot.`
            }
          }
        }
      ],
      quiz: [
        ['Snow looks grey in your photo. You dial…', ['+1', '−1', 'Nothing'], 0, 'White needs plus.'],
        [
          'A singer in a spotlight on a black stage. Good metering mode?',
          ['Spot', 'Multi', 'Entire Screen Avg.'],
          0,
          'Spot ignores the black background.'
        ],
        [
          'In which mode does compensation do nothing?',
          ['A with a fixed ISO', 'S with Auto ISO', 'M with a fixed ISO'],
          2,
          'You already control everything there. With Auto ISO it works again.'
        ]
      ],
      onCamera:
        'MENU → Exposure/Color → Metering → Metering Mode. In the same place, set Spot Metering Point to Focus Point Link. With Spot as the focus area, the circle then follows your focus point, as it does here.',
      onPhone: 'Fill your phone frame with a white sheet, then a black jacket. Both come out greyish. That is the meter’s assumption.'
    },
    {
      id: 'hist',
      title: 'Histogram and zebra',
      minutes: 4,
      cards: [
        `<p>Screens mislead. In sunlight every photo looks dark, and at night every photo looks bright. The <b>histogram</b> does not. It counts pixels from black on the left to white on the right.</p><ul><li>Piled against the <b>right</b> edge: highlights are lost to pure white.</li><li>Piled against the <b>left</b> edge: shadows are lost to pure black.</li><li>The middle shape does not matter. A night photo <em>should</em> lean left.</li></ul>`,
        {
          w: 'cam',
          text: '<p><b>Zebra</b> paints stripes over anything about to turn pure white. Reduce exposure until only a few small stripes are left on Ella’s fur.</p>',
          o: {
            scene: 'portrait',
            dials: ['EC'],
            modes: false,
            disp: 1,
            toggles: ['zebra'],
            cam: { mode: 'A', N: 9, bias: 0, ec: 5, zebra: true },
            goal: {
              text: 'Keep the detail in Ella’s white fur.',
              checks: [
                ['Highlights safe', x => x.r.off <= 0],
                ['Not too dark', x => x.r.off >= -2]
              ],
              fail: x => (x.r.off > 0 ? 'Too many stripes. Dial down.' : 'You went darker than needed.')
            }
          }
        },
        `${tip('What to protect', 'Lost highlights cannot be recovered. Dark shadows in a RAW file usually can. When unsure, protect the bright areas.')}`,
        {
          w: 'cam',
          text: '<p>Here one photo cannot hold everything: either the garden turns white or the table goes dark. <b>Bracketing</b> takes three photos with one press: a dark, a normal and a bright one. “1 EV” means that they are one stop apart.</p>',
          o: {
            scene: 'window',
            dials: [],
            modes: false,
            drives: ['single', 'bracket1'],
            cam: { subj: 'garden', mode: 'A', N: 18, area: 'spot', fx: 0.3, fy: 0.45, tripod: true },
            goal: {
              text: 'Take a bracket. Keep the photo in which the garden is right.',
              checks: [
                ['Three photos with one press', x => x.c.drive === 'bracket1'],
                ['Garden correctly bright', x => Math.abs(x.r.off) <= 1]
              ],
              fail: x =>
                x.c.drive === 'bracket1'
                  ? 'The garden is too bright in this one. Take the bracket again and keep the dark photo.'
                  : 'Set the drive mode to Bracketing 1 EV, then press once.'
            }
          }
        }
      ],
      quiz: [
        [
          'A histogram jammed against the right edge means…',
          ['Lost highlights', 'A perfect exposure', 'Too much noise'],
          0,
          'Those pixels are pure white with no detail.'
        ],
        [
          'Zebra stripes appear on a streetlamp only. You should…',
          ['Darken the photo until they are gone', 'Carry on, that is fine', 'Change the white balance'],
          1,
          'Light sources are allowed to be white.'
        ],
        [
          'Why not trust the screen outdoors?',
          ['It has too few pixels', 'Sunlight changes how bright it looks', 'It shows only the middle'],
          1,
          'Your eyes adapt. The histogram does not.'
        ],
        [
          'What is a bracket of three photos for?',
          ['A subject that moves too fast', 'Light that one photo cannot hold', 'A lens that is not sharp enough'],
          1,
          'One is dark, one normal, one bright. Keep the best, or join all three on a computer.'
        ]
      ],
      onCamera:
        'Press DISP (top of the control wheel) to cycle to the histogram. Zebra: MENU → Exposure/Color → Zebra Display. Bracketing is a drive mode: left on the control wheel.',
      onPhone: 'Open one of your photos in the Photo reader, under Practice, to see its histogram.'
    },
    {
      id: 'man',
      title: 'Manual mode without fear',
      minutes: 5,
      cards: [
        `<p>In <b>M</b> the camera only advises, using the <b>meter</b>. Zero means it would have chosen this brightness. Positive is brighter.</p><p>Use M when <b>the light is steady</b>: night on a tripod, a room with lamps, a studio. Your exposure stays the same from shot to shot, even when a white car drives through.</p>`,
        {
          w: 'cam',
          text: '<p>Follow the order: movement, depth, brightness. Watch <b>M.M.</b> on the screen, which is the metered value.</p>',
          o: {
            scene: 'night',
            dials: ['A', 'T', 'S'],
            modes: false,
            toggles: ['tripod'],
            cam: { mode: 'M', auto: false, N: 9, T: 21, S: 0 },
            goal: {
              text: 'Night street on a tripod at ISO 100 to 200, f/5.6 or higher.',
              checks: [
                ['ISO 200 or lower', x => x.r.S <= 3],
                ['f/5.6 or higher', x => x.r.N >= 15],
                ['No shake', GOALS.steady],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x =>
                !GOALS.steady(x)
                  ? 'Put it on the tripod.'
                  : GOALS.bright(x)
                    ? 'Check ISO and aperture.'
                    : x.r.off < 0
                      ? 'Too dark. You have plenty of time, so slow the shutter.'
                      : 'Too bright. Shorten the shutter.'
            }
          }
        },
        `<p>There is a hybrid: <b>M with Auto ISO</b>. You fix aperture and shutter, and ISO floats. It is excellent for sport and wildlife, and compensation still works.</p>`
      ],
      quiz: [
        [
          'When is M most useful?',
          ['When the light is steady', 'When clouds keep passing', 'When you are in a hurry'],
          0,
          'With steady light, one setting works for the whole session.'
        ],
        [
          'The meter in M reads −2. The photo will be…',
          [
            'Two stops darker than the camera suggests',
            'Two stops brighter than the camera suggests',
            'Correct, because M ignores the meter'
          ],
          0,
          'Negative means darker than the meter’s idea of correct.'
        ],
        [
          'M plus Auto ISO is good for…',
          ['Sport and wildlife', 'Long exposures on a tripod', 'Nothing, because they cancel out'],
          0,
          'Fixed speed and depth, automatic brightness.'
        ]
      ],
      onCamera: 'With Live View Display effects on, the screen shows the brightness you will get.',
      onPhone: 'In a Pro mode, set everything by hand for one evening in one room.'
    }
  ]
};
