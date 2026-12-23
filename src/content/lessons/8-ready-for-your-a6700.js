/* Unit 8: Ready for your a6700. How to write a lesson: docs/ADDING-CONTENT.md */

import { tip } from '../tip.js';

export default {
  title: 'Ready for your a6700',
  about: 'Body, menus, setup, your own buttons and video.',
  lessons: [
    {
      id: 'body',
      title: 'A tour of the body',
      minutes: 5,
      cards: [
        `<p>You already know what the settings do. Now learn where they live. The aim is to change them <b>without taking your eye from the viewfinder</b>.</p>`,
        { w: 'body', text: '<p>Tap every control at least once.</p>' },
        `<p>Three clusters to remember:</p><ul><li><b>Right index finger</b>: shutter button and front dial.</li><li><b>Right thumb</b>: rear dial, AF-ON, Fn, control wheel and C1.</li><li><b>Left hand</b>: lens rings and nothing else.</li></ul>`
      ],
      quiz: [
        [
          'Where is the MENU button?',
          ['Above the screen, beside the viewfinder', 'Below the screen, next to Playback', 'On top, behind the shutter button'],
          0,
          'It sits apart from the thumb buttons because you should rarely need it.'
        ],
        [
          'What does the top of the control wheel do?',
          ['DISP', 'ISO', 'Drive mode'],
          0,
          'Top is DISP, right is ISO, left is Drive mode, bottom is Exposure comp.'
        ],
        [
          'The trash button is also…',
          ['C3 when shooting', 'AF-ON when shooting', 'The way back to the menu'],
          0,
          'While shooting it acts as Custom Button 3.'
        ]
      ],
      onCamera: 'The full map and a timed game are in the a6700 section.',
      onPhone: 'Hold a small box like a camera and rehearse: index finger, thumb, left hand under the lens.'
    },
    {
      id: 'menu',
      title: 'Fn first, MENU last',
      minutes: 5,
      cards: [
        `<p>There are three ways to reach a setting. Use the fastest one that works:</p><ol><li><b>A dial or button</b>: instantly, by touch.</li><li><b>Fn</b>: a grid of 12 favourites. You can fill it yourself, separately for photo and video.</li><li><b>MENU</b>: everything else, in tabs.</li></ol>`,
        { w: 'fn', text: '<p>A practice Fn screen. Find each item it asks for.</p>' },
        `<p>MENU tabs by colour and icon: <b>Main, Shooting, Exposure/Color, Focus, Playback, Network, Setup, My Menu</b>. Guess the tab from the topic and you will be right most of the time. The a6700 section has quests to practise.</p>`
      ],
      quiz: [
        ['How many items does the Fn menu hold?', ['6', '12', '30'], 1, 'Twelve for stills and another twelve for movies.'],
        ['Where would you look for Peaking Display?', ['Focus tab', 'Network tab', 'Playback tab'], 0, 'It helps with focus.'],
        [
          'Where would you find Fn Menu Settings?',
          ['Setup → Operation Customize', 'Shooting → Shooting Display', 'Setup → Reset/Save Settings'],
          0,
          'Setup holds the customisation of buttons and dials.'
        ]
      ],
      onCamera: 'Press and hold an icon in the Fn menu on the touchscreen to replace it.',
      onPhone: 'Rearrange your phone’s camera shortcuts so the two you use most are one tap away.'
    },
    {
      id: 'setup',
      title: 'Setup day',
      minutes: 5,
      cards: [
        `<p>Do this once at a table, with a charged battery. The camera does not charge over USB while it is switched on, so charge first. Then you can forget about it.</p>`,
        { w: 'setup' },
        `<p>Sony’s <b>Creators’ App</b> sets the clock, copies photos to your phone and works as a remote control.</p>`
      ],
      quiz: [
        [
          'Where should you format a new card?',
          ['In the camera', 'On a computer', 'It makes no difference'],
          0,
          'The camera creates the folders it expects.'
        ],
        [
          'What does “Release w/o Card: Disable” prevent?',
          ['Shooting with no card inside', 'Shooting with a full card', 'Deleting photos by accident'],
          0,
          'It has saved many afternoons.'
        ]
      ],
      onCamera: 'The checklist also lives in the a6700 section and keeps your ticks.',
      onPhone: 'Install Creators’ App before the camera arrives so pairing is quick.'
    },
    {
      id: 'custom',
      title: 'Make the camera yours',
      minutes: 4,
      cards: [
        `<p>After a week you will know what you reach for. Then customise:</p><ul><li><b>C1</b>: Subject Recognition target, or Metering.</li><li><b>C2</b>: Focus Area, already the default.</li><li><b>Wheel rotation</b>: ISO, so your thumb controls it directly.</li><li><b>My Menu</b>: Format, Silent Mode, SteadyShot.</li></ul><p>Path: <b>MENU → Setup → Operation Customize → Custom Key/Dial Set.</b> You can give a new job to C1, C2, C3, MOVIE, AF-ON, Fn, and the wheel with its centre button. MENU, playback and DISP keep theirs.</p>`,
        {
          w: 'keys',
          goal: 1,
          text: '<p>Plan your own buttons before the camera arrives. Give each setting a place, then see if your fingers find it: six short scenes, no time limit.</p>'
        },
        `<p>Then store three full setups on the mode dial with <b>Shooting → Shooting Mode → Camera Set. Memory</b>:</p><table class="stack"><thead><tr><th>Dial</th><th>For</th><th>Setup</th></tr></thead><tbody><tr><td><b>1</b></td><td>People</td><td>A, f/2, Auto ISO, min. 1/125, AF-C, Human</td></tr><tr><td><b>2</b></td><td>Action</td><td>S, 1/1000, Auto ISO, AF-C, Tracking, Hi burst</td></tr><tr><td><b>3</b></td><td>Tripod</td><td>M, f/8, ISO 100, AF-S, 2 s timer, SteadyShot off</td></tr></tbody></table>${tip('Careful', 'Recalling 1, 2 or 3 replaces your current settings. Glance at the screen after turning the dial.')}`
      ],
      quiz: [
        ['Which button opens Focus Area by default?', ['C2', 'MENU', 'Playback'], 0, 'Sony assigns Focus Area to C2.'],
        [
          'What is stored in 1, 2 and 3?',
          ['Photos', 'Complete camera setups', 'Phone pairings'],
          1,
          'Mode, aperture, shutter, focus settings and more.'
        ],
        [
          'You change one setting many times a day. Where does it belong?',
          ['Near your thumb or index finger', 'On the first page of the menu', 'On C3, in the bottom corner'],
          0,
          'You should reach it without looking away from the viewfinder.'
        ]
      ],
      onCamera: 'You can back up everything with Setup → Reset/Save Settings → Save/Load Settings.',
      onPhone: 'Write down the five settings you change most on your phone. Those deserve buttons.'
    },
    {
      id: 'video',
      title: 'Video in ten minutes',
      minutes: 8,
      cards: [
        `<p>The a6700 is a strong video camera, and you already know the basics. Three things differ:</p><ul><li><b>Frame rate</b>: a video is a row of still pictures. 24 or 25 a second looks like cinema, 50 or 60 is smoother, and 100 or 120 is for slow motion.</li><li><b>The shutter speed follows the frame rate</b>: about <b>double</b> it. For 25 pictures a second use 1/50.</li><li><b>So you control brightness with aperture, ISO and ND filters.</b></li></ul>`,
        `<p>Which frame rates you can choose depends on one setting, the <b>NTSC/PAL Selector</b>. The names come from old television systems. Today they stand for two sets of numbers:</p><table class="stack"><thead><tr><th></th><th>PAL</th><th>NTSC</th></tr></thead><tbody><tr><td><b>Used in</b></td><td>Europe, most of Asia, Africa, Australia</td><td>North America, Japan and some others</td></tr><tr><td><b>Mains power</b></td><td>Usually 50 Hz</td><td>Usually 60 Hz</td></tr><tr><td><b>Cinema look</b></td><td>25p</td><td>24p or 30p</td></tr><tr><td><b>Smooth</b></td><td>50p</td><td>60p</td></tr><tr><td><b>Slow motion</b></td><td>100p</td><td>120p</td></tr></tbody></table><p style="margin-top:16px">Choose the one that fits the <b>mains power</b> where you film. Many lamps flicker in step with it. A shutter speed of 1/50 or 1/100 hides the flicker at 50 Hz, and 1/60 or 1/125 at 60 Hz.</p>${tip('Set it once, at the start', 'MENU → Setup → Area/Date → NTSC/PAL Selector. Copy your card first, because some Sony cameras want to format it after the change.')}`,
        {
          w: 'video',
          goal: 1,
          text: '<p>Film the flying gull. The marks under the picture show where the gull was while the shutter was open. Long marks mean blur, and wide gaps mean stutter.</p>'
        },
        `<p><b>Slow motion</b> on the camera: turn the ring under the mode dial to <b>S&Q</b>. The rates are in <b>Shooting → Image Quality/Rec → S&Q Settings</b>. The camera films many pictures a second and plays them back at the normal rate, so 100 pictures shown at 25 a second run four times slower. S&Q records <b>no sound</b>, and 4K at 100p or 120p shows a narrower view.</p>`,
        `<table class="stack"><thead><tr><th>Start with</th><th>Setting</th></tr></thead><tbody><tr><td>File Format</td><td>XAVC S 4K</td></tr><tr><td>Rec Frame Rate</td><td>25p with PAL, 24p with NTSC</td></tr><tr><td>Shutter</td><td>1/50. Under 60 Hz lamps, 1/60</td></tr><tr><td>Focus</td><td>AF-C with recognition on</td></tr><tr><td>Stabilization</td><td>SteadyShot Active for walking</td></tr></tbody></table>${tip('Leave Log for later', 'S-Log3 footage looks grey until it is graded and is easy to get wrong. S-Cinetone looks good straight away.')}`
      ],
      quiz: [
        [
          'Filming at 25 fps, a natural shutter speed is…',
          ['1/25', '1/50', '1/1000'],
          1,
          'Double the frame rate gives natural motion blur.'
        ],
        [
          'Too bright at 1/50 outdoors. The best tool is…',
          ['An ND filter', 'A faster shutter', 'Higher ISO'],
          0,
          'It cuts light and keeps motion natural.'
        ],
        [
          'The mains power where you film is 50 Hz. Set the selector to…',
          ['Either one, it makes no difference', 'NTSC', 'PAL'],
          2,
          'PAL has 25p, 50p and 100p, which fit lamps on 50 Hz.'
        ],
        [
          'Which one gives smooth slow motion?',
          ['25p with a very fast shutter', '100p or 120p', '24p, slowed down in an app'],
          1,
          'Only many pictures a second leave enough of them when time is stretched.'
        ]
      ],
      onCamera:
        'Turn the lower ring of the mode dial to the movie icon. The frame rate is in Shooting → Image Quality/Rec → Movie Settings.',
      onPhone: 'Film ten steady five-second clips of one place and cut them together.'
    }
  ]
};
