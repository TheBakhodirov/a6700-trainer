/* Unit 7: Real situations. How to write a lesson: docs/ADDING-CONTENT.md */

import { owlPercent } from '../../lens-lab/describe.js';
import { CHECKS, GOALS } from '../goals.js';
import { tip } from '../tip.js';

/* Is something at this distance, in m, truly sharp? */
const sharpAt = m => x => Math.abs(x.s.zmin / m - x.b.fo.q) * x.b.k * 1080 < 1;

export default {
  title: 'Real situations',
  about: 'Complete recipes, each with a camera to try them on.',
  lessons: [
    // People first: everybody has them near. From still to walking, then from daylight to dark rooms.
    {
      id: 'portrait',
      title: 'Portraits',
      minutes: 4,
      cards: [
        `<p><b>Recipe:</b> A mode, f/1.8 to f/2.8, 50 mm or longer, AF-C with recognition set to Human, minimum shutter 1/125.</p><ol><li>Find soft light first: open shade or a window.</li><li>Move the person away from the background.</li><li>Shoot at eye level and focus on the nearest eye.</li><li>Talk. The frame after the smile is often the best one.</li></ol>`,
        {
          w: 'cam',
          text: '<p>Full controls. Ella has sat down for you, less than two metres away. For a dog the recipe is the same, only the recognition target is Animal. Make a portrait that Ella’s family would put on the wall.</p>',
          o: {
            scene: 'portrait',
            groups: true,
            dials: ['A', 'T', 'S', 'EC'],
            cam: { subj: 'ella', mode: 'P', N: 15, pose: 2 },
            goal: {
              text: 'Flattering portrait: longer lens, soft background, sharp eye, bright face.',
              checks: [
                ['50 mm or longer', x => x.c.f >= 50],
                ['Soft background', x => x.b.bg * 1080 > 20],
                ['Sharp eye', GOALS.at('eye')],
                ['No shake', GOALS.steady],
                ['Bright face', x => Math.abs(x.r.off) <= 1]
              ],
              fail: x =>
                !GOALS.steady(x)
                  ? 'Too slow to hold by hand. Use 1/125 or faster.'
                  : Math.abs(x.r.off) > 1
                    ? 'The bright park behind Ella fools the meter. Add a little compensation.'
                    : x.at('eye') >= 3
                      ? 'Focus went somewhere else. Tap Ella’s eye, or go back to Wide with recognition on.'
                      : 'Open the aperture. If the park is still clear, use a longer lens: 85 mm, under Lens and support.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Sculptures never get tired, so they are good practice for faces. This lion turns its head, and one eye is farther away than the other. At f/1.4 only one of them can be sharp, and now it is the wrong one. Take the <b>nearer</b> eye, or everybody who sees the photo feels that something is off.</p>',
          o: {
            scene: 'lion',
            tap: true,
            dials: ['A'],
            modes: false,
            cam: { mode: 'A', N: 3, f: 85, area: 'spot', fx: 0.4097, fy: 0.5115 },
            goal: {
              text: 'Tap the eye that is nearer to you.',
              checks: [
                ['Nearer eye sharp', GOALS.at('near')],
                ['f/2.8 or wider', x => x.r.N <= 9]
              ],
              fail: x =>
                x.r.N > 9
                  ? 'Now nearly everything is sharp. Open the aperture again and choose.'
                  : 'The focus lies somewhere else. Tap the nearer eye exactly.'
            }
          }
        }
      ],
      quiz: [
        [
          'Two people side by side at f/1.4. The risk is…',
          ['One face falls out of focus', 'The photo gets noisy', 'The skin colours change'],
          0,
          'Use f/2.8 to f/4 for two or more people.'
        ],
        [
          'Best everyday portrait light?',
          ['Direct sun at noon', 'Open shade or a window', 'A ceiling lamp above the head'],
          1,
          'Large, soft and directional.'
        ]
      ],
      onCamera: 'Save this as memory 1 on the mode dial.',
      onPhone: 'Take a window-light portrait at 2× or 3×, not 1×.'
    },
    {
      id: 'street',
      title: 'People in the street',
      minutes: 5,
      cards: [
        `<p><b>Recipe:</b> A mode at f/8, Auto ISO with a minimum shutter of 1/250, 24 to 35 mm, AF-C with recognition set to Human.</p><p>In the street, the moment is over before you have turned a dial. So work in this order: first the settings, then a good place, then wait until someone walks into it.</p>`,
        {
          w: 'cam',
          text: '<p>A cyclist is on the way, and that is faster than a walk: 1/250 is not enough. Get ready: aperture and shutter are yours, and Auto ISO takes care of the brightness.</p>',
          o: {
            scene: 'bike',
            dials: ['A', 'T'],
            modes: false,
            cam: { mode: 'M', auto: true, N: 13, T: 18, f: 35, af: 'C' },
            goal: {
              text: 'The cyclist frozen, and the street behind sharp too.',
              checks: [
                ['Movement frozen', GOALS.frozen],
                ['Far end of the street sharp', x => x.b.bg * 1080 < 2],
                ['ISO 3200 or lower', x => x.r.S <= 15]
              ],
              fail: x =>
                !GOALS.frozen(x)
                  ? 'The cyclist is smeared. Choose 1/500.'
                  : x.b.bg * 1080 >= 2
                    ? 'Only the cyclist is sharp. Close the aperture to about f/8.'
                    : 'The ISO is too high. f/8 and 1/500 are enough here.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>You can even do without autofocus. Set a distance by hand, close the aperture, and press when someone comes into the part that is sharp. This is <b>zone focus</b>, not the focus area called Zone. The camera does not search, so it cannot pick the wrong thing.</p>',
          o: {
            scene: 'bike',
            dials: ['MF', 'A'],
            modes: false,
            cam: { mode: 'A', N: 6, f: 35, af: 'M', mf: 0.35, minT: 27 },
            goal: {
              text: 'Everything sharp between 4.5 and 15 m. The cyclist may ride anywhere in it.',
              checks: [
                ['Sharp at 4.5 m', sharpAt(4.5)],
                ['Sharp at 15 m', sharpAt(15)]
              ],
              fail: x => {
                const m = x.s.zmin / x.b.fo.q;
                return m > 12
                  ? 'The focus is too far away. Turn the ring to about 8 m.'
                  : m < 6
                    ? 'The focus is too near. Turn the ring to about 8 m.'
                    : 'The distance is good. Now close the aperture until the zone is deep enough.';
              }
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Now let the cyclist blur on purpose. A slow shutter shows the movement, as long as the street around it stays sharp.</p>',
          o: {
            scene: 'bike',
            dials: ['T'],
            modes: false,
            cam: { subj: 'car', mode: 'S', T: 30, f: 35, af: 'C', cx: 0.42, cy: 0.6 },
            goal: {
              text: 'The cyclist a soft blur, the street sharp.',
              checks: [
                ['Clearly blurred', x => x.b.motion * 1080 > 12],
                ['No shake', GOALS.steady]
              ],
              fail: x =>
                GOALS.steady(x)
                  ? 'The cyclist is still almost frozen. Turn to 1/60 or slower.'
                  : 'Too slow to hold by hand, so the street blurs as well. Stay between 1/60 and 1/15.'
            }
          }
        },
        `<p><b>The person comes before the photo.</b></p><ul><li>Do not hide. Smile, and show the photo to anyone who asks.</li><li>A shake of the head means no. If someone wants a photo deleted, delete it.</li><li>Ask the parents before you photograph children.</li><li>What you may take, and what you may publish, differs from country to country. Look it up before you travel.</li></ul>`
      ],
      quiz: [
        [
          'Why f/8 in the street, and not f/1.8?',
          ['People look at you less often', 'A small focus error does not show', 'It lets in light for a fast shutter'],
          1,
          'At f/8 and 35 mm, everything between about 3 and 10 m is sharp.'
        ],
        [
          'Your focus is set to 5 m by hand. When do you press?',
          ['When the focus box turns green', 'When the person is about 5 m away', 'When the person has walked past you'],
          1,
          'The camera no longer focuses, so the distance decides. At f/8, a step more or less does not matter.'
        ],
        [
          'Someone sees your camera and shakes their head. You…',
          ['Lower the camera and nod', 'Step back and use a longer lens', 'Take one quick photo and walk on'],
          0,
          'That was a no. The next moment comes soon.'
        ]
      ],
      onCamera: 'MENU → Exposure/Color → Exposure → ISO AUTO Min. SS → 1/250.',
      onPhone: 'Find a wall in good light and stand still. Frame it first, then wait until someone walks into the frame.'
    },
    {
      id: 'low',
      title: 'Low light indoors',
      minutes: 4,
      cards: [
        `<p>Restaurants, birthdays and concerts are the hardest everyday light. Work through this list:</p><ol><li>Open the aperture all the way.</li><li>Choose the <b>slowest shutter that is safe for the subject</b>: 1/60 for people sitting, 1/200 for people dancing.</li><li>Let ISO go where it must. Auto ISO stops at 6400 until you raise its maximum.</li><li>Move the subject towards the light. One step can win two stops.</li></ol>`,
        {
          w: 'cam',
          text: '<p>Today the guest of honour is a bear. A real guest would move, so go no slower than 1/60.</p>',
          o: {
            scene: 'birthday',
            groups: true,
            dials: ['A', 'T', 'S', 'EC'],
            cam: { mode: 'A', N: 15, lens: 'prime', isoMax: 21 },
            goal: {
              text: 'Handheld, sharp, 1/60 or faster, ISO 3200 or lower.',
              checks: [
                ['1/60 or faster', x => x.r.T >= 18],
                ['Handheld', x => !x.c.tripod],
                ['Sharp, no shake', x => GOALS.sharp(x) && GOALS.steady(x)],
                ['ISO 3200 or lower', x => x.r.S <= 15],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x =>
                !GOALS.sharp(x)
                  ? 'Focus missed. Tap the bear’s eyes, or switch recognition on.'
                  : x.c.tripod
                    ? 'Guests move, tripod or not. Hold the camera by hand.'
                    : x.r.T < 18
                      ? 'Slower than 1/60. Choose S mode and set the shutter yourself.'
                      : !GOALS.steady(x)
                        ? 'The camera shook. Switch SteadyShot on.'
                        : x.r.S > 15
                          ? 'Too much grain. Open the aperture first, then use no more speed than you need.'
                          : 'Check the brightness.'
            }
          }
        }
      ],
      quiz: [
        [
          'f/5.6 at ISO 12800. You switch to f/1.8. Roughly what ISO now?',
          ['6400', '3200', '1250'],
          2,
          'f/5.6 to f/1.8 is about 3⅓ stops.'
        ],
        [
          'Cheapest way to get more light?',
          ['Raise the f-number by two stops', 'Move the subject to a lamp or window', 'Buy a small flash for the shoe'],
          1,
          'Light falls off fast with distance.'
        ]
      ],
      onCamera: 'Under LED lights, turn on Anti-flicker or use the mechanical shutter if you see bands.',
      onPhone: 'Photograph dinner by the window side of the table, then the wall side.'
    },
    {
      id: 'stage',
      title: 'Concerts and talks',
      minutes: 5,
      cards: [
        `<p>A stage is the opposite of snow: one person in bright light, and black all around. The camera tries to lift the black, and the <b>face turns white</b>.</p><p><b>Recipe:</b> M mode, the widest aperture, 1/200, Auto ISO, AF-C. And measure the <b>face</b>, not the hall.</p>`,
        {
          w: 'cam',
          text: '<p>The show has not begun, so there is time to practise. Multi counts the dark hall as well, and the wood of the ukulele has lost its colour. Turn compensation down until you see the grain again.</p>',
          o: {
            scene: 'ukulele',
            dials: ['EC'],
            modes: false,
            cam: { mode: 'A', N: 9, f: 105, isoMax: 21 },
            goal: {
              text: 'Wood with colour, in a hall that stays dark.',
              checks: [['Wood right', x => Math.abs(x.r.off) <= 1]],
              fail: x =>
                x.r.off > 0
                  ? 'The wood is still too bright. Go further to the minus side.'
                  : 'Now the wood is too dark. Come back a little.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Or let the camera measure the wood alone, as you would measure a face. Choose <b>Spot</b> and tap the ukulele. The circle leaves out the hall, and compensation stays at 0.</p>',
          o: {
            scene: 'ukulele',
            dials: [],
            modes: false,
            tap: true,
            meters: ['multi', 'spot'],
            cam: { mode: 'A', N: 9, f: 135, isoMax: 21 },
            goal: {
              text: 'Let the camera measure the wood.',
              checks: [
                ['Spot metering', x => x.c.meter === 'spot'],
                ['Wood right', GOALS.bright],
                ['Ukulele sharp', GOALS.sharp]
              ],
              fail: x =>
                x.c.meter !== 'spot'
                  ? 'Multi still counts the dark hall. Choose Spot.'
                  : GOALS.bright(x)
                    ? 'Bright enough, but the focus is not on the ukulele. Tap it.'
                    : `The circle reads something ${x.r.off < 0 ? 'bright' : 'dark'}. Tap the wood below the strings.`
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Soon someone will play. The wood stands still, but hands do not: at 1/60 they smear, 1/200 holds them. Set the camera <b>before</b> the show, so that later you only watch and press.</p>',
          o: {
            scene: 'ukulele',
            dials: ['A', 'T'],
            modes: false,
            cam: { mode: 'M', auto: true, N: 15, T: 18, ec: -9, f: 70, af: 'C', isoMax: 24 },
            goal: {
              text: 'Fast enough for hands, with little noise.',
              checks: [
                ['1/200 or faster', x => x.r.T >= 23],
                ['ISO 3200 or lower', GOALS.clean]
              ],
              fail: x =>
                x.r.T < 23 ? 'Hands would smear. Set 1/200 or faster.' : 'The fast shutter raised the ISO. Open the aperture all the way.'
            }
          }
        },
        `<p><b>Be a good guest</b></p><ul><li>Ask first whether photos are allowed, and from where.</li><li><b>No flash.</b> It disturbs everyone, and it wipes out the stage light that you came for.</li><li>Switch on Silent Mode, and switch off the AF Illuminator, the small orange lamp.</li><li>Keep your screen dark and your elbows in. The people behind you want to see too.</li></ul>`
      ],
      quiz: [
        [
          'White spotlight, black stage, Multi, compensation 0. The face comes out…',
          ['Too bright', 'Too dark', 'Just right'],
          0,
          'The camera lifts the black, and the face goes up with it.'
        ],
        [
          'The face is sharp, but the hands are smeared at 1/60. What helps?',
          ['SteadyShot switched on', 'A faster shutter', 'A tripod in the aisle'],
          1,
          'SteadyShot and a tripod hold the camera still, not the hands of the speaker.'
        ],
        [
          'Photos are allowed at the talk. What do you set before it begins?',
          ['A burst, so you miss nothing', 'The flash, at its lowest power', 'Silent Mode, without a flash'],
          2,
          'Then nobody notices you, and the stage light stays as it is.'
        ]
      ],
      onCamera:
        'Before the lights go down: MENU → Shooting → Shutter/Silent → Silent Mode Settings, and MENU → Focus → AF Illuminator: Off. If you see bands under LED lamps, go back to the mechanical shutter and press while people clap.',
      onPhone: 'At the next concert or school play, tap the face on the screen and pull the brightness down until the skin has colour.'
    },
    // Then what moves: a burst is explained first, then following, then long lenses and tiny things, where every tremble shows.
    {
      id: 'action',
      title: 'Kids, pets and action',
      minutes: 5,
      cards: [
        `<p><b>Recipe:</b> S mode at 1/1000 (or M with Auto ISO), AF-C, Wide or Tracking, recognition on, Continuous Shooting Hi.</p><ul><li>Get down to their eye level.</li><li>Pre-focus where they <em>will</em> be and let them run into the frame.</li><li>Hold the button for a short <b>burst</b>: three to five photos, no more.</li></ul><p><b>How long can a burst last?</b> Photos wait in the camera’s memory, the <b>buffer</b>, until the card has saved them. When it is full, the camera slows down. Sony’s figures at top speed: about 59 photos with compressed RAW, 44 with RAW & JPEG, and only 23 with lossless compressed RAW. JPEG alone runs to 1000 or more. So RAW & JPEG gives you about four seconds, which is another reason for short bursts.</p>`,
        {
          w: 'cam',
          text: '<p>Tibu the husky never sits still. Use a faster shutter, and a focus that follows him.</p>',
          o: {
            scene: 'pet',
            dials: ['T'],
            modes: false,
            toggles: ['afc'],
            cam: { mode: 'S', T: 15, af: 'S', f: 85 },
            goal: {
              text: 'A sharp Tibu, with no more ISO than he needs.',
              checks: [
                ['Frozen', GOALS.frozen],
                ['Sharp on the eye', GOALS.sharp],
                ['ISO 1600 or lower', x => x.r.S <= 12]
              ],
              fail: x =>
                !GOALS.sharp(x)
                  ? 'Tibu moved after the focus had locked. Switch on AF-C, so that it follows him.'
                  : !GOALS.frozen(x)
                    ? 'He is still smeared. Turn the shutter speed towards 1/500.'
                    : 'Faster than he needs. A slower shutter lets in more light, and the ISO goes down.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Now a cyclist rides past, and everything on your camera is set wrong. Fix it.</p>',
          o: {
            scene: 'bike',
            groups: true,
            dials: ['A', 'T', 'S', 'EC'],
            cam: { mode: 'A', N: 21, auto: false, S: 0, af: 'S', eye: false, area: 'wide', f: 85, cx: 0.35, cy: 0.54 },
            goal: {
              text: 'A photo of the cyclist that is worth keeping.',
              checks: [
                ['Frozen', GOALS.frozen],
                ['Sharp on the head', GOALS.sharp],
                ['No shake', GOALS.steady],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x =>
                !GOALS.sharp(x)
                  ? 'Open the Focus tab: AF-C, and recognition on.'
                  : !GOALS.frozen(x) || !GOALS.steady(x)
                    ? 'The shutter is too slow for a cyclist this close. Use S mode at 1/1000 or faster.'
                    : 'Check the brightness.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Now a burst: eight photos a second. Tibu comes nearer, and now and then he looks at you. Press once for four photos, or hold the button for up to eight. Then tap through them: with AF-S each one is softer than the one before.</p>',
          o: {
            scene: 'pet',
            live: true,
            dials: [],
            modes: false,
            toggles: ['afc'],
            drives: ['single', 'hi'],
            cam: { mode: 'A', N: 3, af: 'S', f: 70, minT: 27, pose: 2 },
            goal: {
              text: 'Keep the best photo of a burst: Tibu looks at you, the eye sharp.',
              checks: [
                ['Continuous Shooting Hi', x => x.c.drive === 'hi'],
                ['Focus follows: AF-C', x => x.c.af === 'C'],
                ['Tibu looks at you', x => x.c.pose === 2],
                ['Sharp on the eye', GOALS.sharp]
              ],
              fail: x =>
                x.c.drive !== 'hi'
                  ? 'Set the drive mode to Continuous Shooting Hi first.'
                  : x.c.af !== 'C'
                    ? 'AF-S keeps the distance of the first photo, and Tibu moves on. Switch to AF-C and take another burst.'
                    : 'Begin when Tibu starts to turn his head, and keep a photo in which he looks at you.'
            }
          }
        }
      ],
      quiz: [
        [
          'Best focus setup for a running dog?',
          ['AF-S with a central Spot', 'AF-C with animal recognition', 'Manual focus with peaking'],
          1,
          'It moves towards you unpredictably.'
        ],
        [
          'Why short bursts?',
          ['Each photo gets a faster shutter', 'You react better and have less to sort', 'Autofocus works only in short bursts'],
          1,
          'Long bursts are hard to time and slow to sort.'
        ],
        [
          'A burst with AF-S while a dog runs towards you. You get…',
          [
            'Sharp photos, because eight a second is fast',
            'Photos that get softer one after the other',
            'Photos that are all equally soft'
          ],
          1,
          'The focus stays where it was for the first photo. AF-C measures again for each one.'
        ]
      ],
      onCamera: 'Hi+ reaches about 11 frames per second, but the screen does not show the subject live. Hi gives about 8.',
      onPhone: 'Use burst on a jumping friend. Pick the one frame with the best shape.'
    },
    {
      id: 'pan',
      title: 'Panning',
      minutes: 3,
      cards: [
        `<p>Panning means <b>following</b> a moving subject with a slow shutter. The subject stays fairly sharp and the background turns into streaks. It is the most fun you can have with a cyclist.</p><p><b>Recipe:</b> S mode, 1/15 to 1/60, AF-C, burst. Turn from the hips and keep turning <b>after</b> you press.</p>`,
        {
          w: 'cam',
          text: '<p>Show the speed.</p>',
          o: {
            scene: 'bike',
            dials: ['T'],
            modes: false,
            toggles: ['pan'],
            cam: { mode: 'S', T: 30, af: 'C', f: 35, cx: 0.36, cy: 0.67 },
            goal: {
              text: 'Sharp cyclist, streaked street.',
              checks: [
                ['Following the cyclist', x => x.c.pan],
                ['Strong streaks', x => x.b.bgMotion > 0.055],
                ['Cyclist still sharp', GOALS.frozen],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x =>
                !x.c.pan
                  ? 'Switch on “Pan with the cyclist” first.'
                  : x.b.bgMotion <= 0.055
                    ? 'Slower, so the background has time to streak.'
                    : !GOALS.frozen(x)
                      ? 'A little too slow. The cyclist is breaking up.'
                      : 'Too bright: the aperture cannot close any further. Go a little faster.'
            }
          }
        },
        `<p>Look at the wheels: the frame is sharp, but the spokes are gone. Things that turn or swing still blur when you follow the subject, and that is what tells the eye “fast”.</p><p>Expect a low success rate. One good frame in ten is normal, even for people who do it for a living.</p>`
      ],
      quiz: [
        ['Panning needs a…', ['Slowish shutter', 'Very fast shutter', 'High ISO'], 0, 'The background needs time to blur.'],
        [
          'When should you stop turning?',
          ['At the moment you press', 'After the shutter closes', 'Just before you press'],
          1,
          'Follow through, like a tennis stroke.'
        ]
      ],
      onCamera: 'Some lenses have a second stabilization mode for panning.',
      onPhone: 'Hard on a phone in daylight. Try at dusk with a manual app at 1/30.'
    },
    {
      id: 'wild',
      title: 'Wild animals',
      minutes: 5,
      cards: [
        `<p><b>Recipe:</b> S mode at 1/1000 with Auto ISO, 200 mm or longer, AF-C, recognition set to Animal or Bird, Continuous Shooting Hi. Birds in flight need 1/2000 or faster.</p><p>Wild animals keep their distance, so <b>reach</b> comes first. Twice the focal length makes the animal twice as large in the photo.</p>`,
        {
          w: 'cam',
          text: '<p>An owl, 22 m away. Turn the focal length dial, and stop at 135 mm on the way: even there the owl is small.</p>',
          o: {
            scene: 'lookout',
            dials: ['F'],
            modes: false,
            cam: { lens: 't18300', f: 50, mode: 'S', T: 30, af: 'C' },
            goal: {
              text: 'Let the owl fill a quarter of the height of the photo.',
              checks: [['Owl a quarter of the height or more', x => owlPercent(x.c.f) >= 25]],
              fail: x => `The owl fills ${owlPercent(x.c.f)}% of the height. Turn the dial further.`
            }
          }
        },
        {
          w: 'cam',
          text: '<p>600 mm, by hand. A long lens enlarges the trembling of your hands too. SteadyShot calms that, but it cannot stop a bird that turns its head. Only a fast shutter can.</p>',
          o: {
            scene: 'lookout',
            dials: ['T'],
            modes: false,
            toggles: ['stab'],
            cam: { lens: 'p200600', f: 600, mode: 'S', T: 15, af: 'C' },
            goal: {
              text: 'Ready for the moment when the owl turns its head.',
              checks: [
                ['1/500 or faster', x => x.r.T >= 27],
                ['No shake', GOALS.steady],
                ['ISO 1600 or lower', x => x.r.S <= 12]
              ],
              fail: x =>
                x.r.T < 27
                  ? 'If the owl moves now, its face is smeared. Choose 1/500 or faster.'
                  : !GOALS.steady(x)
                    ? 'Your hands shook. Switch SteadyShot on, or use a faster shutter.'
                    : 'Faster than a sitting owl needs. A slower shutter lets in more light, and the ISO goes down.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>The camera focused on the hillside, because nobody told it to look for a bird. Switch recognition on. On the a6700, also set the target to <b>Animal</b> or <b>Bird</b>.</p>',
          o: {
            scene: 'lookout',
            dials: ['F'],
            modes: false,
            toggles: ['eye'],
            showAF: true,
            cam: { lens: 'p200600', f: 400, mode: 'S', T: 30, af: 'C', eye: false },
            goal: {
              text: 'Sharp eyes, soft hillside.',
              checks: [['Sharp on the eyes', GOALS.sharp]],
              fail: () => 'The focus is on the hillside, so the owl is soft. Switch recognition on.'
            }
          }
        },
        `<p><b>The animal comes before the photo.</b></p><ul><li>Let the lens go closer, not your feet.</li><li>No flash, and stay away from nests.</li><li>A short look at you is normal. If it keeps staring, stops eating or moves off, you are too close. Step back slowly, or leave.</li></ul>`
      ],
      quiz: [
        [
          'At 50 mm the owl fills 5% of the height. And at 300 mm?',
          ['About a third', 'All of it', 'Twice as much, 10%'],
          0,
          'Six times the focal length makes it six times as large: about 30%.'
        ],
        [
          'SteadyShot is on and the bird sits still. Why 1/500?',
          [
            'SteadyShot does not work with long lenses',
            'A fast shutter makes the photo brighter',
            'The bird can turn its head at any moment'
          ],
          2,
          'SteadyShot calms your hands. It cannot calm the bird.'
        ],
        [
          'A deer stops eating and keeps staring at you. You…',
          ['Take two quick steps closer', 'Step back slowly and wait', 'Use the flash to light its eyes'],
          1,
          'It no longer feels safe. With more room it goes back to eating, and that is the better photo.'
        ]
      ],
      onCamera:
        'MENU → Focus → Subject Recognition → Recognition Target: Animal or Bird. For no shutter sound: MENU → Shooting → Shutter/Silent → Silent Mode Settings.',
      onPhone: 'Photograph a bird in the park at 1×, then with the longest zoom from the same spot. Do not go closer when it looks up.'
    },
    {
      id: 'macro',
      title: 'Close-ups',
      minutes: 5,
      cards: [
        `<p><b>Recipe:</b> M mode at f/8 and 1/500 with Auto ISO, AF-C, recognition set to Insect.</p><p>Every lens has a nearest distance. Closer than that, it cannot focus. A <b>macro lens</b> gets so near that the picture of an insect on the sensor is as large as the insect itself. That is called life size, or <b>1:1</b>. At 1:2 the picture is half as large. Most other lenses end between 1:3 and 1:10.</p>`,
        {
          w: 'cam',
          text: '<p>A butterfly, not two centimetres long. The kit zoom stands as near as it can focus. Put the macro lens on and turn the Distance dial.</p>',
          o: {
            scene: 'bloom',
            dials: ['F'],
            modes: false,
            toggles: ['macro'],
            cam: { lens: 'kit', mag: 1, mode: 'M', N: 15, T: 27, af: 'C' },
            goal: {
              text: 'Show the butterfly at half life size, 1:2, or larger.',
              checks: [['1:2 or larger', x => x.c.mag >= 0.5]],
              fail: x =>
                x.c.lens === 'kit'
                  ? 'The kit zoom cannot focus any nearer, so the butterfly stays small. Switch to the macro lens.'
                  : 'The macro lens can go nearer. Turn the Distance dial further.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>The nearer you are, the thinner the sharp zone. At 1:1 and f/2.8 it is a quarter of a millimetre deep. A smaller opening helps, and so does a small step back.</p>',
          o: {
            scene: 'bloom',
            dials: ['F', 'A'],
            modes: false,
            cam: { mag: 1, mode: 'M', N: 9, T: 27, af: 'C' },
            goal: {
              text: 'Head and wing sharp in one photo, at 1:3 or larger.',
              checks: [
                ['1:3 or larger', x => x.c.mag >= 0.33],
                ['Head and wing sharp', x => x.at('eye') < 3 && x.at('wing') < 3]
              ],
              fail: x =>
                x.c.mag < 0.33
                  ? 'Now the butterfly is very small. Go a little nearer.'
                  : x.r.N < 18
                    ? 'The head is sharp, the wing is not. Close the aperture to f/8 or f/11.'
                    : 'Almost. Step back a little more, or close the aperture one more stop.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>Wind sways the flower, and your hands tremble. Close up, both show much more. SteadyShot helps less here than far away, and it cannot stop the wind at all.</p>',
          o: {
            scene: 'bloom',
            dials: ['T'],
            modes: false,
            showAF: true,
            cam: { mag: 1, mode: 'M', N: 18, T: 18, af: 'C' },
            goal: {
              text: 'No blur from the wind or from your hands. Auto ISO keeps the photo bright.',
              checks: [
                ['Flower frozen', GOALS.frozen],
                ['No shake', GOALS.steady],
                ['ISO 3200 or lower', x => x.r.S <= 15]
              ],
              fail: x =>
                !GOALS.frozen(x) || !GOALS.steady(x)
                  ? 'Still smeared. Turn the shutter dial to a faster time.'
                  : 'Faster than this wind needs. A slower shutter brings the ISO down.'
            }
          }
        },
        `<p><b>Focus with your body.</b> If autofocus goes back and forth and finds nothing, set the distance by hand. Then lean forward very slowly and take a burst while the eye passes through the sharp zone.</p><ul><li>Come early. On a cool morning insects sit still until the sun has warmed them.</li><li>Move slowly, and keep your shadow off the flower.</li><li>Do not catch or chill an insect for a photo, and do not pick its flower.</li></ul>`
      ],
      quiz: [
        [
          'A lens goes to 1:1. What does that mean?',
          ['Its picture is as high as it is wide', 'A thing is life size on the sensor', 'It focuses down to exactly one metre'],
          1,
          'A butterfly of 18 mm is then 18 mm long on a sensor that is 23 mm wide.'
        ],
        [
          'The eye is sharp, the wing is soft. What helps?',
          ['f/11, or a small step back', 'A faster shutter, or AF-C', 'SteadyShot, or a higher ISO'],
          0,
          'Both make the sharp zone deeper. A faster shutter only stops movement.'
        ],
        [
          'The flower sways in the wind. You…',
          ['Switch SteadyShot on and use 1/60', 'Hold your breath and go nearer', 'Use 1/500 and let the ISO rise'],
          2,
          'Only a fast shutter stops what moves in front of the camera.'
        ]
      ],
      onCamera:
        'MENU → Focus → Subject Recognition → Recognition Target: Insect. The camera then marks the head or the whole insect, not the eye, so enlarge the photo and check the eye. For focus by hand, switch on Peaking Display.',
      onPhone:
        'Go as near to a flower as your phone can focus. Tap its middle, then lean a little back and forth and watch the sharp zone move.'
    },
    {
      id: 'product',
      title: 'A small product studio',
      minutes: 6,
      cards: [
        `<p>Something to sell, a gift, a thing you made: a table, a sheet of paper and two lamps are enough. Build the light <b>one lamp at a time</b>:</p><ol><li>The <b>main light</b> shows what the thing is.</li><li>A <b>second light</b> from behind lifts it off the background.</li><li>A light on the <b>backdrop</b> sets the mood.</li></ol><p>Look at the photo after each step. If a lamp improves nothing, switch it off.</p>`,
        {
          w: 'cam',
          text: '<p>A black camera on dark paper is hard, because black sinks into black. Under <b>Which light</b> you choose the lamp that you want to change.</p>',
          o: {
            scene: 'blackcam',
            light: true,
            modes: false,
            dials: [],
            cam: { mode: 'A', N: 18, auto: false, S: 0, lamp: 7, soft: true, tripod: true },
            goal: {
              text: 'Use the second light, so that the outline stands out and the front can still be seen.',
              checks: [CHECKS.apart, CHECKS.readable],
              fail: x =>
                !GOALS.readable(x)
                  ? 'Now the outline is there, but the front is dark. Bring the main light to the front, or make the second one weaker.'
                  : x.c.lamp2 < 0
                    ? 'The top of the camera still sinks into the paper. Switch on the second light.'
                    : 'Not enough yet. Put the second light behind the camera, a little to one side, and make it stronger.'
            }
          }
        },
        `<p><b>Shiny things are mirrors.</b> On polished metal and glass one sees the lamp itself. So ask two questions: what does it mirror towards the camera, and is that beautiful?</p><ul><li>A small lamp becomes a hard white dot.</li><li>A large lamp or a white card becomes a smooth band of light.</li><li>Is the reflection in the wrong place? Move the lamp, not the thing.</li></ul>`,
        {
          w: 'cam',
          text: '<p>The lamp stands beside your camera and shines straight into the glass of this watch.</p>',
          o: {
            scene: 'goldwatch',
            light: true,
            modes: false,
            dials: [],
            cam: { mode: 'A', N: 18, auto: false, S: 0, lamp: 0, tripod: true },
            goal: {
              text: 'Get the white dot out of the dial.',
              checks: [CHECKS.dial],
              fail: x =>
                x.c.lamp < 0
                  ? 'Without the main light the dial stays dull. Switch it on again.'
                  : x.lamp.glare > 0.35
                    ? 'A lamp can still be seen in the glass. Move it on, or make it large.'
                    : 'The dot is gone, but the dial is too dark now. Let the light come more from the front.'
            }
          }
        },
        `<p><b>Clear things show what is behind them.</b> A lamp from the front does little for glass. There are two classic ways, and both light it from behind:</p><ul><li><b>Bright background</b>: only the backdrop is lit. The edges of the glass turn dark, like a drawing.</li><li><b>Dark background</b>: a lamp behind the glass, outside the photo. The edges light up.</li></ul>`,
        {
          w: 'cam',
          text: '<p>Here is a bottle of thick glass, lit from the front. Its edges hardly show.</p>',
          o: {
            scene: 'perfume',
            light: true,
            modes: false,
            dials: [],
            cam: { mode: 'A', N: 18, auto: false, S: 0, lamp: 0, soft: true, tripod: true },
            goal: {
              text: 'Draw the bottle with dark edges on a bright background.',
              checks: [CHECKS.darkLines],
              fail: x =>
                x.c.back === 0
                  ? 'The background has no light of its own yet. Choose Backdrop and make it bright.'
                  : x.c.lamp >= 0
                    ? 'The lamp still brightens the edges. Switch the main light off.'
                    : 'Close. Make the backdrop brighter, and leave every other lamp off.'
            }
          }
        }
      ],
      quiz: [
        [
          'A black product disappears in a black background. What helps first?',
          ['A light from behind that parts the two', 'A stronger light from the front', 'A longer exposure of both'],
          0,
          'It brightens the paper around the thing, or draws a bright line along its edge. More light from the front makes both of them grey.'
        ],
        [
          'There is a hard white dot on a polished spoon. It is…',
          ['A scratch in the metal', 'Your small lamp in a mirror', 'Dust on the sensor'],
          1,
          'Shiny things show the lamp. A large lamp gives a smooth band instead.'
        ],
        [
          'How do you get dark edges on a clear glass?',
          ['Light the glass from the front', 'Light only the background', 'Turn off every single lamp'],
          1,
          'The thick edges bend the light, so there one does not see the bright background.'
        ]
      ],
      onCamera:
        'Tripod, A mode at f/8 to f/16, ISO 100. The time may be long, because nothing moves. Use the 2 second self-timer, and turn off other lamps in the room, because their colour mixes in.',
      onPhone:
        'Stand a glass of water in front of a bright window, then in front of a dark wall with a lamp behind it, outside the photo. Compare the edges.'
    },
    // Then the tripod and slow shutters: from much light to almost none.
    {
      id: 'land',
      title: 'Landscapes',
      minutes: 4,
      cards: [
        `<p><b>Recipe:</b> A mode, f/8, ISO 100, tripod if the light is low, focus about a third of the way into the scene.</p><ul><li>Include something near, something in the middle and something far.</li><li>Watch the sky with zebra or the histogram.</li><li>Come back when the light is low.</li></ul>`,
        {
          w: 'cam',
          text: '<p>A classic dusk seascape.</p>',
          o: {
            scene: 'sea',
            groups: true,
            dials: ['A', 'T', 'S', 'EC'],
            cam: { subj: 'posts', mode: 'P', auto: true },
            goal: {
              text: 'Clean, deep and sharp from the posts to the green marker.',
              checks: [
                ['f/8 to f/11', x => x.r.N >= 18 && x.r.N <= 21],
                ['ISO 100', x => x.r.S === 0],
                ['Posts and green marker sharp', x => x.at('posts') < 1 && x.at('light') < 1],
                ['No shake', GOALS.steady],
                ['Sky kept', x => x.r.off <= 1 && x.r.off >= -2]
              ],
              fail: x =>
                !GOALS.steady(x)
                  ? 'ISO 100 at f/8 needs time here. Use the tripod.'
                  : x.r.N < 18 || x.r.N > 21 || x.r.S
                    ? 'Set A mode, f/8 and ISO 100.'
                    : x.at('light') >= 1 || x.at('posts') >= 1
                      ? 'Not deep enough. Zoom out to 24 mm and focus on the posts.'
                      : 'Check the brightness. Exposure compensation near zero works here.'
            }
          }
        }
      ],
      quiz: [
        [
          'Why f/8 and not f/22?',
          ['f/22 softens everything a little', 'f/22 lets in too much light', 'f/22 has a thin sharp zone'],
          0,
          'This is diffraction. With a wide lens, f/8 already gives plenty of depth.'
        ],
        [
          'The sky is pure white and the land is fine. Next frame…',
          ['Expose less, then lift the land in RAW', 'Expose more to brighten the land', 'Raise the ISO to hold the sky'],
          0,
          'Protect highlights first.'
        ]
      ],
      onCamera: 'Bracketing in Drive Mode takes a dark, a normal and a bright frame to blend later.',
      onPhone: 'Kneel down and put a rock or flower large in the foreground of a wide shot.'
    },
    {
      id: 'rooms',
      title: 'Rooms with bright windows',
      minutes: 5,
      cards: [
        `<p>Photos for a rental or a sale should show the whole room, upright and sharp.</p><ul><li><b>Stand in a corner or a doorway</b>, with 10 to 16 mm.</li><li><b>Hold the camera level.</b> Tilted up or down, it makes the walls lean.</li><li><b>Tripod, A mode, f/8, ISO 100.</b> Nothing moves here, so the time may be long.</li><li>Tidy up first. A wide lens shows everything.</li></ul>`,
        {
          w: 'cam',
          text: '<p>First the frame. How much of the room fits, and what is sharp?</p>',
          o: {
            scene: 'bedroom',
            dials: ['F', 'A'],
            modes: false,
            cam: { f: 18, mode: 'A', N: 9, auto: false, S: 0, tripod: true },
            goal: {
              text: 'The whole room, sharp from the ceiling lamp to the sea.',
              checks: [
                ['12 mm or wider', x => x.c.f <= 12],
                ['f/8 to f/11', x => x.r.N >= 18 && x.r.N <= 21],
                ['Lamp, bed and sea view sharp', x => ['lantern', 'main', 'view'].every(k => x.at(k) < 1.5)]
              ],
              fail: x => (x.c.f > 12 ? 'Part of the room is missing. Zoom out.' : 'Set f/8. At 10 mm that is enough for the whole room.')
            }
          }
        },
        {
          w: 'cam',
          text: '<p>That photo had a white hole where the sea should be. Your eyes see both, because they adapt. The light outside is about four stops brighter than the bed. Expose for the view and look at the room.</p>',
          o: {
            scene: 'bedroom',
            dials: ['T'],
            modes: false,
            cam: { subj: 'view', f: 10, mode: 'M', N: 18, T: 3, auto: false, S: 0, tripod: true },
            goal: {
              text: 'Make the sea view right with the shutter alone.',
              checks: [['Sea view right', x => Math.abs(x.light('view')) <= 2]],
              fail: x =>
                x.light('view') > 0 ? 'The view is still too bright. Use a faster shutter.' : 'Now even the view is dark. Go back a little.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>One photo cannot hold both, but five can. <b>Bracketing 2 EV, 5 photos</b> goes from four stops darker to four stops brighter. Then press <b>Join the photos</b>: the view comes from the dark ones, the room from the bright ones.</p>',
          o: {
            scene: 'bedroom',
            dials: [],
            modes: false,
            drives: ['single', 'bracket5'],
            cam: { f: 10, mode: 'A', N: 18, auto: false, S: 0, tripod: true },
            goal: {
              text: 'Bed and sea view, both right in one photo.',
              checks: [
                ['Bed right', x => Math.abs(x.light('main')) <= 2],
                ['Sea view right', x => Math.abs(x.light('view')) <= 2]
              ],
              fail: x =>
                x.c.drive === 'single'
                  ? 'Choose the bracket first, then press once.'
                  : 'Take the bracket again and press “Join the photos”.'
            }
          }
        },
        `${tip('Nothing may move', 'All five photos have to show the same thing. Use a tripod and the self-timer, and keep the f-number the same. A curtain in the wind or a person walking by appears twice.')}<p>The camera saves the photos one by one. You join them on a computer, in a program that can merge a bracket, often under the name <b>HDR</b>. Keep it natural: a window should still be the brightest thing in the room.</p>`
      ],
      quiz: [
        [
          'The room is right, the window is white. What helps?',
          ['A bracket, joined later', 'A higher ISO for the room', 'A wider aperture, f/2.8'],
          0,
          'The dark photos hold the view, the bright ones hold the room.'
        ],
        [
          'Why does the aperture stay the same in a bracket?',
          ['The lens would wear out sooner', 'The sharp zone would change', 'The colours would get colder'],
          1,
          'In A mode only the time changes. So all photos have the same sharpness and fit together.'
        ],
        [
          'The walls lean inwards in your photo. Next time…',
          ['Zoom in and step back', 'Close the aperture', 'Hold the camera level'],
          2,
          'Walls stay upright when the camera points neither up nor down.'
        ]
      ],
      onCamera:
        'Drive Mode, left on the control wheel → Cont. Bracket, where you hold the button until all photos are taken. For the tripod: MENU → Shooting → Drive Mode → Bracket Settings, and switch on the self-timer there.',
      onPhone:
        'Stand in a doorway and photograph a room with a window. Tap the window, then the darkest corner, and compare the two photos.'
    },
    {
      id: 'night',
      title: 'Night streets and light trails',
      minutes: 5,
      cards: [
        `<p>Night gives you two different photos.</p><p><b>Handheld street:</b> widest aperture, 1/60 to 1/125, Auto ISO with its maximum at 6400 or 12800, compensation around −1.</p><p><b>Light trails:</b> tripod, M mode, ISO 100, f/8 to f/11, 5 to 20 seconds, 2 second self-timer.</p>`,
        {
          w: 'cam',
          text: '<p>Paint with the traffic.</p>',
          o: {
            scene: 'night',
            groups: true,
            dials: ['A', 'T', 'S', 'EC'],
            cam: { mode: 'M', auto: false, N: 6, T: 12, S: 12 },
            goal: {
              text: 'Long red and white trails, sharp street.',
              checks: [
                ['5 seconds or longer', x => x.r.Tv >= 4.9],
                ['Street sharp', GOALS.sharp],
                ['No shake', GOALS.steady],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x =>
                !GOALS.steady(x)
                  ? 'Tripod first (Lens and support tab).'
                  : x.r.off > 2
                    ? 'Long time means lots of light. Lower ISO and use a higher f-number.'
                    : 'Balance the meter.'
            }
          }
        }
      ],
      quiz: [
        [
          'Streetlights turn into neat stars at…',
          ['f/1.4 to f/2', 'f/11 to f/16', 'Any aperture'],
          1,
          'Small apertures create starbursts from the blades.'
        ],
        [
          'Why use the self-timer on a tripod?',
          ['It gives autofocus more time to lock', 'Pressing the button shakes the camera', 'It lets the sensor cool down first'],
          1,
          'Two seconds lets the vibration settle.'
        ]
      ],
      onCamera: 'Long Exposure NR takes a second dark frame of the same length, so a 20 second photo takes 40.',
      onPhone: 'Rest your phone against a railing and use night mode on a busy road.'
    },
    {
      id: 'stars',
      title: 'Stars and the Milky Way',
      minutes: 6,
      cards: [
        `<p><b>Recipe:</b> tripod, M mode, the widest aperture, 10 to 20 seconds, ISO 1600 to 6400, manual focus on a star, 2 second self-timer.</p><p>Darkness matters more than the camera. Get far from town, on a night without a moon. Then take a <b>wide lens with a low f-number</b>: f/1.4 collects six times as much light as a kit zoom at f/3.5.</p>`,
        {
          w: 'cam',
          text: '<p>In this darkness <b>autofocus finds nothing to hold on to</b>. Focus by hand: switch the magnifier on and turn the ring until the bright star is as small as it gets.</p>',
          o: {
            scene: 'stars',
            dials: ['MF'],
            modes: false,
            toggles: ['loupe'],
            cam: { mode: 'M', auto: false, N: 3, T: -12, S: 15, tripod: true, af: 'M', mf: 0.8, f: 16 },
            goal: {
              text: 'Make every star a point.',
              checks: [['Stars sharp', GOALS.sharp]],
              fail: () => 'Every star is a soft disc, because the focus is too near. Turn the ring towards ∞.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>The earth turns, so the stars move on while the shutter is open. A tripod does not stop that. The rule of thumb for the a6700: <b>500 ÷ (1.5 × focal length)</b> seconds. At 35 mm that is about 10. For a large print, take half of that.</p>',
          o: {
            scene: 'stars',
            dials: ['T', 'S'],
            modes: false,
            toggles: ['loupe'],
            cam: { mode: 'M', auto: false, N: 3, T: -15, S: 12, tripod: true, af: 'M', mf: 0, f: 35, loupe: true },
            goal: {
              text: 'Turn the short lines back into points, and keep the photo bright.',
              checks: [
                ['Stars are points', GOALS.points],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x =>
                !GOALS.points(x)
                  ? 'The stars are still lines. Shorten the time to 10 seconds.'
                  : x.r.off < 0
                    ? 'The stars are points, but the photo is too dark. Raise the ISO.'
                    : 'The stars are points, but the photo is too bright. Lower the ISO.'
            }
          }
        },
        {
          w: 'cam',
          text: '<p>This photo at f/3.5 and 20 seconds took ISO 20000, and the hill is full of noise. Open the aperture and take the ISO down.</p>',
          o: {
            scene: 'stars',
            dials: ['A', 'S'],
            modes: false,
            cam: { mode: 'M', auto: false, N: 11, T: -13, S: 23, tripod: true, af: 'M', mf: 0, f: 16 },
            goal: {
              text: 'The same brightness with much less noise.',
              checks: [
                ['ISO 3200 or lower', GOALS.clean],
                ['Correct brightness', GOALS.bright]
              ],
              fail: x =>
                !GOALS.clean(x)
                  ? 'The ISO is still high. Every full stop of aperture cuts it in half.'
                  : x.r.off < 0
                    ? 'Too dark. Turn the aperture to a lower f-number first.'
                    : 'Too bright. Lower the ISO further.'
            }
          }
        },
        `<p><b>Before you go</b></p><ul><li>Check when the moon rises and sets.</li><li>Practise manual focus and the self-timer at home. In the dark you find the buttons by touch.</li><li>Your eyes need about 20 minutes to get used to the dark. Dim your phone.</li><li>After the first photo, enlarge a star on the screen. Correct the focus, then take the rest.</li></ul>`
      ],
      quiz: [
        [
          'Autofocus hunts back and forth and never locks on the sky. You…',
          ['Focus by hand on a bright star', 'Raise the ISO until it locks', 'Let it focus on the dark hill first'],
          0,
          'There is too little light for autofocus. Your eye and the magnifier do better.'
        ],
        [
          'How long can you expose at 50 mm before stars become lines?',
          ['About 2 seconds', 'About 7 seconds', 'About 30 seconds'],
          1,
          '500 ÷ (1.5 × 50) is a little under 7. A longer lens enlarges the movement too.'
        ],
        [
          'Tripod, perfect focus, and still every star is a short line. What helps?',
          ['A heavier tripod and no wind', 'SteadyShot switched on', 'A shorter shutter time'],
          2,
          'The camera stood still. The sky moved.'
        ]
      ],
      onCamera:
        'Switch to manual focus, then MENU → Focus → Focus Assistant → Focus Magnifier. For the self-timer: MENU → Shooting → Drive Mode. Switch SteadyShot off on the tripod.',
      onPhone:
        'On a clear night, lean your phone on something solid and photograph the sky in night mode. Look for stars that you could not see yourself.'
    }
  ]
};
