/* Unit 9: After the shot. How to write a lesson: docs/ADDING-CONTENT.md */

import { tip } from '../tip.js';

export default {
  title: 'After the shot',
  about: 'Copy, edit and share your photos, look after the camera, and plan your first month.',
  lessons: [
    {
      id: 'transfer',
      title: 'From camera to phone and computer',
      minutes: 6,
      cards: [
        `<p>On a phone your photos are already where you need them. On a camera they sit on the card until you fetch them. There are three ways:</p><table class="stack"><thead><tr><th>Way</th><th>Best for</th><th>You need</th></tr></thead><tbody><tr><td><b>Phone app</b></td><td>A few photos to share now</td><td>Creators’ App from Sony</td></tr><tr><td><b>Cable</b></td><td>A whole day, without a card reader</td><td>A USB-C cable. It is not in the box</td></tr><tr><td><b>Card reader</b></td><td>A whole day, without using the camera battery</td><td>A reader for SD cards</td></tr></tbody></table>`,
        `<p><b>Pair the phone once</b>, at home, with a charged battery.</p><ol><li>Install <b>Creators’ App</b> on the phone and switch its Bluetooth on.</li><li>On the camera: <b>MENU → Network → Cnct./PC Remote → Smartphone Connection</b>.</li><li>In the app, add the camera and follow both screens.</li></ol><p><b>Then send photos</b> whenever you like. Play back a photo and press <b>Fn</b>, which is the Send to Smartphone button during playback. Send this photo, or choose several.</p>${tip('Which size', 'Size of Sending Image can be Original or 2M. 2M is enough for a message. Choose Original if you want to edit, crop or print.')}`,
        `<p><b>To the computer</b> with a cable:</p><ol><li>Connect the camera and switch it on. If it asks for a mode, choose Mass Storage. It then appears like a USB drive. If nothing happens, look at <b>Setup → USB → USB Connection Mode</b>.</li><li>Open the folder <b>DCIM</b>. Your photos are inside. Movies are in a separate folder named <b>CLIP</b>.</li><li><b>Copy</b> them. Do not move, rename or edit files on the card itself.</li><li>Wait until the access lamp on the camera is off before you unplug.</li></ol><p>With a card reader, start at step 2.</p>`,
        {
          w: 'order',
          goal: 1,
          text: '<p>Photos are lost most often on the way, not in the camera. This routine prevents it.</p>',
          t: 'Put the evening routine in order',
          items: [
            ['Switch the camera off and take out the card', 'Never while the access lamp is lit.', 'you need the card in your hand.'],
            ['Copy the whole card to your computer', 'Copy, do not move. The card stays your safety net.', 'get the photos off the card.'],
            ['Open a few photos from the copy', 'A copy you have not opened is only a hope.', 'does the copy really work?'],
            [
              'Make a second copy on another drive or in the cloud',
              'Now one broken drive cannot take everything.',
              'what if this computer breaks tonight?'
            ],
            [
              'Put the card back and format it in the camera',
              'Only now. Formatting erases every photo on the card.',
              'the card is no longer needed.'
            ]
          ]
        },
        `<p><b>When the phone cannot connect</b>, go through this list from the top:</p><ol><li>Airplane mode is off on both, and Bluetooth is on.</li><li>The phone lies next to the camera with the app open.</li><li>The camera battery is not nearly empty.</li><li>Restart both and try again with one photo.</li><li>Remove the pairing on both and pair again.</li></ol><p>If you are in a hurry, use a card reader. Small ones plug straight into a phone.</p>${tip('Choose before you edit', 'Look through quickly and delete the clear failures. Then keep the best one of each similar group. Ten good photos from a day of two hundred is a normal result.')}`
      ],
      quiz: [
        [
          'One photo for a friend, from a café table. Easiest way?',
          ['Creators’ App on your phone', 'A card reader and a laptop', 'A USB cable'],
          0,
          'Press Fn during playback and send it in 2M size.'
        ],
        [
          'When is it safe to format the card?',
          [
            'As soon as the photos appear on the computer',
            'When you have checked two copies',
            'Whenever you change the battery for a fresh one'
          ],
          1,
          'Formatting erases the card. Until then it is one of your copies.'
        ],
        [
          'The phone does not find the camera. Check first…',
          ['The file format and the image size', 'Airplane mode and Bluetooth', 'Whether the lens is attached correctly'],
          1,
          'The two find each other over Bluetooth.'
        ]
      ],
      onCamera: 'In playback, Fn sends the photo to your phone. The size is in Network → Cnct./PC Remote → Select on Cam & Send.',
      onPhone: 'Send one photo from your phone to a computer, without a messaging app. Check that the size in pixels is still the same.'
    },
    {
      id: 'edit',
      title: 'Editing: the order of work',
      minutes: 6,
      cards: [
        `<p>Your phone edits every photo before you see it. With a camera you do it yourself, and it takes two minutes. Work <b>from large to small</b>:</p><ol><li><b>Straighten and crop.</b> Decide what belongs in the photo.</li><li><b>Exposure.</b> Make the subject bright enough.</li><li><b>Highlights and shadows.</b> Bring back the sky, open dark parts a little.</li><li><b>White balance.</b> Make white things look white.</li><li><b>Contrast and colour.</b> A little goes far.</li><li><b>Sharpening and noise.</b> Always last.</li></ol><p>The order matters. A crop changes what you judge, and colours look different once the brightness is right.</p>`,
        {
          w: 'edit',
          goal: 1,
          text: '<p>This photo is tilted, dark and cold, and half a boat sticks in at the edge. Everything can be fixed. The histogram helps you with the light.</p>'
        },
        `<table class="stack"><thead><tr><th>Slider</th><th>What it does</th><th>Stop when</th></tr></thead><tbody><tr><td><b>Exposure</b></td><td>Everything brighter or darker</td><td>The subject looks right</td></tr><tr><td><b>Highlights</b></td><td>Only the brightest parts</td><td>Clouds have shape again</td></tr><tr><td><b>Shadows</b></td><td>Only the dark parts</td><td>You see into them, and they are still dark</td></tr><tr><td><b>Contrast</b></td><td>Bright brighter, dark darker</td><td>The photo has depth</td></tr><tr><td><b>Warmth</b></td><td>From blue to orange</td><td>Skin and white walls look real</td></tr><tr><td><b>Saturation</b></td><td>How strong colours are</td><td>Before you notice it</td></tr></tbody></table>${tip('When RAW helps', 'For small changes a JPEG is fine. RAW helps when you go far: a sky that is almost white, very dark shadows, or a wrong white balance.')}`
      ],
      quiz: [
        [
          'What do you do first?',
          ['Sharpen the details', 'Straighten and crop', 'Make the colours stronger'],
          1,
          'First decide what is in the photo. Then judge its light and colour.'
        ],
        [
          'The clouds are almost white, the rest is fine. Which slider?',
          ['Highlights, down', 'Exposure, up', 'Contrast, up'],
          0,
          'It darkens only the brightest parts.'
        ],
        [
          'When is RAW worth the space?',
          ['For photos that you share at once', 'When you must rescue a sky or deep shadows', 'Whenever the card is nearly full'],
          1,
          'It keeps detail that a JPEG has thrown away.'
        ]
      ],
      onCamera: 'Shooting → Shooting Display → Grid Line Display. A photo that is level in the camera needs no straightening later.',
      onPhone: 'Open an old photo in your phone’s editor. Straighten, crop, then move one slider at a time.'
    },
    {
      id: 'finish',
      title: 'Editing: finish and export',
      minutes: 6,
      cards: [
        `<p>The most common mistake in editing is <b>too much</b>. Your eyes get used to every step, so you keep adding. Three habits help:</p><ul><li><b>Go too far, then back by half.</b> You see the effect clearly first, then make it quiet.</li><li><b>Compare with the original</b> after each step.</li><li><b>Look away</b> for a minute, then look again.</li></ul><p>Signs of too much: grey shadows, glowing skin, a sky darker than the ground, bright lines around edges.</p>`,
        {
          w: 'edit',
          lab: 'calm',
          goal: 1,
          text: '<p>Here someone used a strong preset. Calm it down until it looks like an evening you could have seen.</p>'
        },
        `<p><b>Sharpening</b> makes edges stronger. It helps a photo that is already in focus. It cannot bring back focus that was never there.</p><p><b>Noise reduction</b> smooths the grain from high ISO, but it also smooths skin, hair and feathers. A little grain looks better than plastic.</p><p>Judge both at <b>100%</b>, where one pixel of the photo is one pixel of your screen.</p>`,
        {
          w: 'exports',
          goal: 1,
          text: '<p>Last step: <b>export</b>. The editor saves a new file, and your original stays as it was. How large should the new file be? Too small looks rough. Too large only takes longer to load.</p>'
        },
        `<p>Any phone editor opens the JPEG. For the RAW file, with the ending <b>.ARW</b>, you need one of these:</p><table class="stack"><thead><tr><th>App</th><th>Price</th><th>Good to know</th></tr></thead><tbody><tr><td><b>Imaging Edge Desktop</b></td><td>Free, from Sony</td><td>Sony’s own program for Windows and Mac</td></tr><tr><td><b>darktable</b></td><td>Free, open source</td><td>Powerful, takes time to learn. Version 4.6.1 or later</td></tr><tr><td><b>RawTherapee</b></td><td>Free, open source</td><td>Version 5.11 or later</td></tr><tr><td><b>Lightroom</b></td><td>Subscription</td><td>On computer and phone, with many tutorials</td></tr></tbody></table>${tip('Check before you install', 'New versions change the list. Look for “ILCE-6700”, the full model name of your camera, on the maker’s page of supported cameras.')}`
      ],
      quiz: [
        [
          'The photo is slightly out of focus. What does sharpening do?',
          ['It makes edges harder, but focus does not return', 'It brings the focus back', 'It works, if the file is RAW'],
          0,
          'Detail that was never recorded cannot be sharpened.'
        ],
        [
          'A good long side for a website is about…',
          ['600 pixels', '2000 pixels', '6000 pixels'],
          1,
          'It fills almost every screen and still loads quickly.'
        ],
        [
          'How do you find the right amount of an effect?',
          ['Use the same strong preset for every photo', 'Go too far, then back by half', 'Add a little more each time you look at it'],
          1,
          'You need to see an effect clearly before you can make it quiet.'
        ]
      ],
      onCamera: 'Keep JPEG Image Size at L. You can always make a photo smaller later, but lost detail does not come back.',
      onPhone: 'Edit one photo, wait until tomorrow, and look again. Most people turn something down.'
    },
    {
      id: 'care',
      title: 'Look after your camera',
      minutes: 6,
      cards: [
        `<p>A phone is sealed. A camera with changeable lenses is open for a few seconds each time you change one, and dust can get in. You cannot avoid it completely, but good habits help a lot:</p><ul><li>Prepare everything first, then change quickly.</li><li>Hold the camera with the <b>opening facing down</b>.</li><li>Not in wind, not on a beach, not in rain.</li></ul>`,
        {
          w: 'order',
          goal: 1,
          text: '<p>Changing a lens takes ten seconds once you know the order.</p>',
          t: 'Change the lens',
          items: [
            [
              'Find a clean, calm spot and switch the camera off',
              'Sony asks you to switch off before every change.',
              'think about the place and the power.'
            ],
            [
              'Loosen the rear cap of the new lens',
              'Now it is ready, and the camera stays open for only a few seconds.',
              'what can you prepare while the camera is still closed?'
            ],
            [
              'Point the camera down, press the release button and turn the old lens until it stops',
              'Dust falls down, away from the sensor.',
              'the old lens has to make room.'
            ],
            [
              'Line up the two white marks, push gently and turn until it clicks',
              'Do not press the release button while you do this.',
              'close the camera as fast as you can.'
            ],
            [
              'Put the rear cap on the old lens',
              'Its back glass and contacts are open until you do.',
              'what is still lying there without a cap?'
            ]
          ]
        },
        {
          w: 'dust',
          goal: 1,
          text: '<p>Dust on the sensor looks like soft grey dots. You see it best on a plain sky, with a small aperture.</p>'
        },
        `<p><b>Dots in your photos?</b> Go step by step, from gentle to careful:</p><ol><li><b>Setup → Setup Option → Sensor Cleaning.</b> The sensor shakes the dust off. The battery needs at least 51%.</li><li>Take the lens off, tilt the opening slightly down and use a <b>rubber blower</b>. Keep its tip outside the camera.</li><li>Still there? Take it to a service shop. Do not touch the sensor.</li></ol><p><b>A dirty lens?</b> Blow first, so that you do not rub sand into the glass. Then wipe with a soft lens cloth, slightly damp with lens cleaner, in circles from the centre outward. Never put liquid straight on the lens, and never use spray cans.</p>`,
        `<table class="stack"><thead><tr><th>Where</th><th>What to do</th></tr></thead><tbody><tr><td><b>Rain</b></td><td>The body resists moisture, but it is not waterproof. Cover it, dry it soon, and do not change lenses.</td></tr><tr><td><b>Cold</b></td><td>Batteries get weak. Keep a spare in an inside pocket.</td></tr><tr><td><b>Back in a warm room</b></td><td>Water forms on cold glass and metal. Close the camera in a plastic bag <b>before</b> you go in, and wait about an hour.</td></tr><tr><td><b>Beach</b></td><td>Sand can damage a camera beyond repair. Keep it in the bag, and never change lenses there.</td></tr><tr><td><b>Hot car</b></td><td>Take it with you. It is made for 0 to 40 °C.</td></tr><tr><td><b>At home</b></td><td>Cool and dry, with both caps on. Take the battery out if you will not use the camera for weeks.</td></tr></tbody></table>${tip('Battery and card', 'Carry one spare of each. Use and charge a stored battery at least once a year. Format the card in the camera, not on the computer.')}`
      ],
      quiz: [
        [
          'Which way does the open camera face while you change a lens?',
          ['Up, so you can see inside', 'Down', 'Toward the light'],
          1,
          'Dust falls away from the sensor instead of onto it.'
        ],
        [
          'Soft grey dots sit in the same place in every photo. They are…',
          ['Dust on the sensor', 'Noise from a high ISO', 'Birds far away in the sky'],
          0,
          'Noise and birds change from photo to photo. Dust stays.'
        ],
        [
          'You come in from the snow. The camera should…',
          ['Wait in a closed bag for about an hour', 'Go next to a warm radiator', 'Stay on, so that it dries'],
          0,
          'It warms up slowly, and the water forms on the bag instead.'
        ]
      ],
      onCamera: 'MENU → Setup → Setup Option → Sensor Cleaning. The camera shakes the dust off by itself.',
      onPhone: 'Clean your phone lens with a soft cloth. Photograph a lamp before and after.'
    },
    {
      id: 'month',
      title: 'Your first month',
      minutes: 4,
      cards: [
        `<p>One focus per week works better than trying everything.</p><table class="stack"><thead><tr><th>Week</th><th>Only this</th><th>Assignment</th></tr></thead><tbody><tr><td><b>1</b></td><td>A mode and Auto ISO</td><td>30 photos at f/2, then the same 30 at f/8</td></tr><tr><td><b>2</b></td><td>S mode and AF-C</td><td>One moving subject every day</td></tr><tr><td><b>3</b></td><td>Light</td><td>Same place at sunrise, noon, sunset and night</td></tr><tr><td><b>4</b></td><td>M mode and a story</td><td>Ten photos that belong together</td></tr></tbody></table>`,
        `<ul><li><b>Carry it.</b> A camera in a drawer teaches nothing.</li><li><b>Shoot less, look more.</b> Choose your best three each evening and write one line on why.</li><li><b>Back up.</b> Three copies, two kinds of storage, one somewhere else.</li><li><b>Expect a dip.</b> Your phone will look better for the first two weeks. Then it will not.</li></ul>`,
        {
          w: 'cam',
          text: '<p>Final exam. Any scene skill, full control, your choice of settings.</p>',
          o: {
            scene: 'portrait',
            groups: true,
            dials: ['A', 'T', 'S', 'EC'],
            cam: { mode: 'M', auto: false, N: 21, T: 12, S: 15, af: 'S', eye: false },
            goal: {
              text: 'Three stars in M with ISO set by hand.',
              checks: [
                ['Mode M, fixed ISO', x => x.c.mode === 'M' && !x.c.auto],
                ['Three stars', x => x.rev.stars === 3]
              ],
              fail: x => (x.rev.list.find(l => l.fix) || {}).fix || 'Nearly there.'
            }
          }
        }
      ],
      quiz: [
        [
          'Best habit for improving fast?',
          ['Buying a better lens', 'Explaining why your best three photos work', 'Shooting a thousand frames every day'],
          1,
          'Reflection is what turns practice into skill.'
        ],
        [
          'The 3-2-1 backup rule means…',
          ['3 copies, 2 kinds of storage, 1 elsewhere', '3 cards and 2 cameras in 1 safe bag', 'Every 3 days, to 2 folders on 1 drive'],
          0,
          'One accident should never take everything.'
        ]
      ],
      onCamera: 'Congratulations. You will recognise every control when you open the box.',
      onPhone: 'Keep the phone missions going. They are the same skills.'
    }
  ]
};
