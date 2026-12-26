/* Unit 5: Light and colour. How to write a lesson: docs/ADDING-CONTENT.md */

import { CHECKS, GOALS } from '../goals.js';
import { tip } from '../tip.js';

export default {
  title: 'Light and colour',
  about: 'Read light the way photographers do.',
  lessons: [
    {
      id: 'dir',
      title: 'Direction of light',
      minutes: 4,
      cards: [
        `<p>Before settings, look at <b>where the light comes from</b>. It changes a photo more than any lens.</p>`,
        { w: 'light', text: '<p>Move the lamp around the subject.</p>' },
        `<ul><li><b>Front light</b> is even and flat. Safe, a little dull.</li><li><b>Side light</b> shows texture and shape. Dramatic.</li><li><b>Back light</b> draws a glowing outline. Lovely, but the meter gets fooled, so use plus compensation.</li><li><b>45 degrees from the front</b>, slightly above, is the classic portrait light.</li></ul>`,
        {
          w: 'cam',
          text: '<p>Now with a real breakfast. Tap a place around the table, seen here from above, and the lamp stands there. Look at two things: the crust of the croissant, and the honey.</p>',
          o: {
            scene: 'breakfast',
            light: true,
            modes: false,
            dials: [],
            cam: { mode: 'A', N: 15, lamp: 0 },
            goal: {
              text: 'Find a place for the lamp where every layer of the crust shows.',
              checks: [CHECKS.crust],
              fail: x =>
                x.c.lamp < 0
                  ? 'Only the weak light of the room is left. Turn the lamp on.'
                  : x.c.lamp === 0
                    ? 'From the front the light fills every little shadow. Move the lamp round to a side.'
                    : [3, 4, 5].includes(x.c.lamp)
                      ? 'Look at that honey. But the side of the croissant that you see lies in the dark. Come a little further to the front.'
                      : 'Closer, but the ridges need longer shadows. Go on to the side, with the small lamp.'
            }
          }
        }
      ],
      quiz: [
        [
          'Which light best shows texture in bark or stone?',
          ['Front light', 'Side light', 'An evenly grey sky'],
          1,
          'Side light casts tiny shadows across the surface.'
        ],
        [
          'Backlit portrait comes out dark. You…',
          ['Dial +1', 'Dial −1', 'Raise the f-number'],
          0,
          'The bright background fooled the meter.'
        ]
      ],
      onCamera: 'The Highlight metering mode and zebra help when the sun is in the frame.',
      onPhone: 'Put a cup by a window and walk around it. Take eight photos, one every 45 degrees.'
    },
    {
      id: 'hard',
      title: 'Hard light and soft light',
      minutes: 3,
      cards: [
        `<p>Softness depends on <b>how big the light looks from the subject</b>. The sun is huge but far away, so it is a tiny point in the sky: hard shadows. A cloud turns the whole sky into the light: soft shadows.</p>`,
        { w: 'light', soft: true, text: '<p>Switch between a small lamp and a big soft one. Compare the edges of the shadows.</p>' },
        `<p>To soften light for free: use a <b>window without direct sun</b>, step into <b>open shade</b>, wait for a cloud, or move the subject <b>closer</b> to the window. To find drama, do the reverse.</p>`,
        {
          w: 'cam',
          text: '<p>One more helper costs almost nothing: a <b>white card</b>. Opposite the lamp it sends a little light back into the shadows.</p>',
          o: {
            scene: 'breakfast',
            light: true,
            modes: false,
            dials: [],
            cam: { mode: 'A', N: 15, lamp: 6 },
            goal: {
              text: 'Keep the light at the side, but bring detail back into the dark side of the croissant.',
              checks: [['Light from the side', x => [2, 6].includes(x.c.lamp)], CHECKS.gentle],
              fail: x =>
                ![2, 6].includes(x.c.lamp)
                  ? 'Leave the lamp at the side. The shape comes from there.'
                  : 'The far side is still very dark. Add the white card.'
            }
          }
        }
      ],
      quiz: [
        [
          'What makes light soft?',
          ['A lamp turned down low', 'A source that looks large to the subject', 'A warm colour, as at sunset'],
          1,
          'Size matters, not power or colour.'
        ],
        [
          'Harsh noon sun on a face. Quick fix?',
          ['Move into open shade', 'Stop down to f/16', 'Raise the ISO'],
          0,
          'Open shade gives large, soft light from the sky.'
        ]
      ],
      onCamera: 'Soft light has less contrast, so exposures are easier to get right.',
      onPhone: 'Take a portrait of someone 3 m from a window, then 50 cm from it. Compare the shadow under the nose.'
    },
    {
      id: 'time',
      title: 'Time of day',
      minutes: 4,
      cards: [
        { w: 'time', text: '<p>The same bay from midday to dusk. Drag through the day.</p>' },
        `<ul><li><b>Midday</b>: high, hard, neutral. Good for strong shapes and shade portraits.</li><li><b>Golden hour</b>: roughly the hour after sunrise and before sunset. Low, warm and directional.</li><li><b>Blue hour</b>: 20 to 40 minutes after sunset. The sky and city lights balance, so bring a tripod.</li></ul>${tip('Plan it', 'Search “golden hour” and your town for today’s times. Near the equator it is short, and in northern summers it can last for hours.')}`,
        {
          w: 'cam',
          text: '<p>A camp in the mountains, one tripod, three hours. Go through the day and watch the shadows on the ground, the colour of the grass and the lantern.</p>',
          o: {
            scene: 'campnoon',
            light: true,
            modes: false,
            dials: [],
            cam: { mode: 'A', N: 18 },
            goal: {
              text: 'Take the photo when the light is low and warm.',
              checks: [['Golden hour', x => x.c.scene === 'camp']],
              fail: x =>
                x.c.scene === 'campnoon'
                  ? 'The sun is high: short shadows, neutral colour. Wait a few hours.'
                  : 'The sun is already gone, and the light is blue. Come a little earlier.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Blue hour. The sky is now about as bright as the houses in the lamplight. Take one photo by hand, then one from the tripod, and compare the water.</p>',
          o: {
            scene: 'harbour',
            groups: true,
            dials: ['A', 'T', 'S', 'EC'],
            cam: { subj: 'tower', mode: 'A', N: 9 },
            goal: {
              text: 'A clean photo with a deep blue sky and still water.',
              checks: [
                ['2 seconds or longer', x => x.r.Tv >= 1.9],
                ['ISO 100', x => x.r.S === 0],
                ['No shake', GOALS.steady],
                ['Tower sharp', GOALS.at('tower')],
                ['Sky deep blue', x => x.r.off <= 0 && x.r.off >= -3]
              ],
              fail: x =>
                !GOALS.steady(x)
                  ? 'Nobody can hold that still. Use the tripod.'
                  : x.r.S
                    ? 'With the tripod you have time. Set ISO to 100.'
                    : x.r.Tv < 1.9
                      ? 'The ripples are still there. f/8 makes the exposure longer.'
                      : x.r.off > 0
                        ? 'The camera turns evening into day. Dial compensation to about −0.7.'
                        : 'Check the brightness and the focus.'
            }
          }
        }
      ],
      quiz: [
        [
          'When do city lights and sky balance best?',
          ['At midday', 'Blue hour', 'Around midnight'],
          1,
          'Later on, the sky turns black and contrast gets too strong.'
        ],
        [
          'Golden hour light is…',
          ['High and hard', 'Low and warm', 'Cool and shadowless'],
          1,
          'Low sun travels through more air, which warms it.'
        ]
      ],
      onCamera: 'In changing light, A mode with Auto ISO keeps up. Check the histogram every few minutes.',
      onPhone: 'Photograph one view from your window at four times of day.'
    },
    {
      id: 'flash',
      title: 'Flash without the flash look',
      minutes: 5,
      cards: [
        `<p>The a6700 has <b>no built-in flash</b>. You can add one later, on the shoe on top. Most of the time you will not need it, but it helps when:</p><ul><li>people move in a dark room, and the shutter would have to be too slow;</li><li>a face is in shadow in front of a bright window or sky;</li><li>you photograph something small on a table and want clean light.</li></ul><p>It does not help with things far away. A small flash reaches a few metres, so a stage or a landscape stays dark.</p>`,
        {
          w: 'flash',
          goal: 1,
          text: '<p>A flash that points straight at someone is small and hard, as you saw in “Hard light and soft light”. Point it at a <b>white ceiling</b> and the whole ceiling becomes the lamp. This photo has three problems. Look at the band first.</p>'
        },
        `<p>You just used the main idea of flash: <b>two lights, two controls</b>.</p><table class="stack"><thead><tr><th>Control</th><th>What it changes</th></tr></thead><tbody><tr><td><b>Flash power</b></td><td>Only what the flash reaches</td></tr><tr><td><b>Shutter speed</b></td><td>Only the light of the room</td></tr><tr><td><b>Aperture and ISO</b></td><td>Both together</td></tr></tbody></table><p style="margin-top:16px">The limit is the <b>sync speed, 1/160 s</b>. The shutter is a pair of curtains. Up to 1/160 there is a moment when the whole sensor is open, and the flash fires then. At faster speeds the second curtain is already closing, and it leaves a dark band. Stay at 1/125 or slower and you never see it.</p>`,
        `<p>The camera measures the flash for you. If the result looks too strong, use <b>flash compensation</b>. It works like exposure compensation, but only for the flash. A little less, about −1, often looks more natural.</p>${tip('Buying one later', 'Wait until you really miss it. Then look for a flash made for Sony cameras with automatic exposure (TTL), and a head that tilts and turns, so that you can bounce it. High-speed sync (HSS) helps with portraits in bright sun. Check that a6700 is on its list of supported cameras.')}<p>A coloured ceiling colours the face. If the ceiling is dark, coloured or very high, bounce from a white wall beside you.</p>`
      ],
      quiz: [
        [
          'Why bounce the flash off a white ceiling?',
          ['The light becomes large and soft', 'The battery lasts longer', 'The light reaches further'],
          0,
          'A bigger source gives softer shadows. It costs power, so the flash works harder.'
        ],
        [
          'A dark band covers part of your flash photo. What helps?',
          ['More flash power and a higher ISO', 'A shutter speed of 1/160 or slower', 'Cleaning the lens and the sensor carefully'],
          1,
          'Up to 1/160 the whole sensor is open when the flash fires.'
        ],
        [
          'The face looks right, but the room behind is black. Try…',
          ['Moving the flash closer', 'A slower shutter', 'Flash compensation at −2'],
          1,
          'The shutter speed controls the light of the room. The flash hardly notices it.'
        ]
      ],
      onCamera:
        'MENU → Exposure/Color → Flash → Flash Comp. Switch the camera off before you attach the flash. It does not fire with the electronic shutter.',
      onPhone: 'After dark, photograph someone with the phone flash, then beside a lamp without it. Compare the shadows.'
    },
    {
      id: 'wb',
      title: 'White balance',
      minutes: 4,
      cards: [
        `<p>Light has a colour. Candles and bulbs are <b>orange</b>, shade is <b>blue</b>. Your brain hides this, and the camera has to be told. <b>White balance</b> is the correction.</p>`,
        {
          w: 'cam',
          text: '<p>Try each preset. Notice that <b>Tungsten</b> cools the picture and <b>Shade</b> warms it, because each one cancels the opposite colour.</p>',
          o: {
            scene: 'cafe',
            dials: ['WB'],
            modes: false,
            cam: { mode: 'A', N: 6, wb: 4 },
            goal: {
              text: 'This café looks far too orange. Cool it down without turning it blue.',
              checks: [['Believable colour', x => x.c.wb <= 0 && x.c.wb >= -4]],
              fail: x => (x.c.wb > 0 ? 'Still too warm. Move towards Tungsten.' : 'Now it looks cold. Come back a little.')
            }
          }
        },
        `<p><b>Auto</b> is right most of the time. Choose a preset when Auto removes a mood you want, such as a sunset. If you shoot <b>RAW</b>, you can change white balance later with no loss.</p>`
      ],
      quiz: [
        [
          'A photo under household bulbs looks orange. Which preset?',
          ['Tungsten', 'Shade', 'Daylight'],
          0,
          'Tungsten adds blue to cancel the orange.'
        ],
        [
          'How do you keep a sunset warm?',
          ['Use Daylight or Cloudy instead of Auto', 'Use the Tungsten preset', 'Lower the ISO as far as you can'],
          0,
          'Auto may “correct” the very colour you came for.'
        ],
        [
          'With RAW, white balance is…',
          ['Fixed when you press the button', 'Changeable afterwards', 'Left out, so the photo is grey'],
          1,
          'RAW stores the sensor data before colour is baked in.'
        ]
      ],
      onCamera: 'MENU → Exposure/Color → White Balance. Priority Set in AWB lets Auto keep warm light warmer.',
      onPhone: 'Photograph white paper under a bulb, in shade and in sun. Turn off any auto-enhance first.'
    },
    {
      id: 'raw',
      title: 'RAW, JPEG and Creative Look',
      minutes: 4,
      cards: [
        `<p>A <b>JPEG</b> is a finished photo. The camera applies colour, contrast and sharpening, then throws the rest away. A <b>RAW</b> file keeps everything the sensor saw, but looks flat until you edit it.</p><table class="stack"><thead><tr><th></th><th>JPEG</th><th>RAW</th></tr></thead><tbody><tr><td><b>Size</b></td><td>Small</td><td>Several times larger</td></tr><tr><td><b>Ready to share</b></td><td>Yes</td><td>After editing</td></tr><tr><td><b>Rescue a bright sky</b></td><td>Barely</td><td>Often</td></tr><tr><td><b>Change white balance</b></td><td>Limited</td><td>Freely</td></tr></tbody></table>`,
        {
          w: 'rescue',
          text: '<p>The same photo, taken four stops too dark. Brighten both versions with the slider and look at the shadows.</p>'
        },
        `<p>Start with <b>RAW & JPEG</b>. Share the JPEG today, and keep the RAW for editing. The editing lesson in this course shows what to do with it. <b>Creative Look</b> sets the style of the JPEG: Standard, Portrait, Film, black and white and more. It never changes the RAW.</p>`
      ],
      quiz: [
        ['Which file keeps the most information?', ['JPEG', 'RAW', 'They are equal'], 1, 'JPEG discards what it thinks you will not need.'],
        [
          'Good choice for your first months?',
          ['RAW & JPEG', 'The smallest JPEG, to save space', 'RAW only, so you have to edit'],
          0,
          'You get easy sharing and a safety net.'
        ],
        ['Creative Look changes…', ['The JPEG and the preview', 'The RAW data itself', 'The shutter speed'], 0, 'RAW stays untouched.']
      ],
      onCamera: 'MENU → Shooting → Image Quality/Rec → File Format, then RAW File Type.',
      onPhone: 'If your phone offers RAW or ProRAW, shoot one scene both ways and pull the shadows up in an editor.'
    }
  ]
};
