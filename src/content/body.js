/* The buttons, dials and ports of the a6700. */

export const BODY_PARTS = {
  // id: [name, what it does, tip]
  shutter: ['Shutter button', 'Half-press focuses and measures. Full press takes the photo.', 'Squeeze. Do not stab.'],
  power: [
    'ON/OFF switch',
    'Turns the camera on and off. It is the ring around the shutter button.',
    'The camera starts quickly, so turn it off between places to save battery.'
  ],
  fdial: [
    'Front dial',
    'Changes the aperture in A and M, and the shutter speed in S. In playback it goes to the next or previous photo.',
    'Your index finger reaches it without leaving the shutter button for long.'
  ],
  c2: [
    'C2 button',
    'Custom Button 2. Opens Focus Area until you give it another job.',
    'Press it, then choose an area with the control wheel.'
  ],
  movie: ['MOVIE button', 'Starts and stops recording video.', 'You can give it another job for stills.'],
  mode: ['Mode dial', 'Auto, P, A, S, M and your saved setups 1, 2, 3.', 'Leave it on A when you put the camera away.'],
  still: [
    'Still/Movie/S&Q dial',
    'The ring under the mode dial. Switches between photo, video and slow or quick motion.',
    'If your menus look strange, check this ring first.'
  ],
  rdial: [
    'Rear dial',
    'Changes the shutter speed in M and S, and the aperture in A. In playback it goes to the next or previous photo.',
    'With a photo enlarged, turn it to see the same spot on the next photo. That is the quick way to find the sharpest one.'
  ],
  shoe: ['Multi Interface Shoe', 'Holds a flash or a microphone and connects it to the camera.', 'Keep the cover on when it is empty.'],
  evf: [
    'Viewfinder',
    'A small screen for your eye with 2.36 million dots.',
    'Best in sunlight, and holding the camera to your face keeps it steadier.'
  ],
  sensor: [
    'Eye sensor',
    'Notices your eye and switches from the monitor to the viewfinder.',
    'If the monitor goes black, something is covering this.'
  ],
  dio: [
    'Diopter-adjustment dial',
    'Sharpens the viewfinder for your eyesight.',
    'Turn it until the numbers look crisp. It does not affect photos.'
  ],
  menu: ['MENU button', 'Opens the full menu. Press again to go back.', 'It is above the monitor, away from your thumb.'],
  lcd: ['Monitor', 'A 3-inch touchscreen that flips out to the side and turns.', 'Fold it with the screen inwards to protect it in a bag.'],
  afon: [
    'AF-ON button',
    'Focuses without the shutter button. In playback it enlarges the photo.',
    'After enlarging, turn the control wheel to zoom and press its sides to move around.'
  ],
  c1: ['C1 button', 'Custom Button 1, on the thumb rest.', 'A good home for Recognition Target.'],
  fn: ['Fn button', 'Opens 12 favourite settings. In playback it sends photos to your phone.', 'Faster than MENU for nearly everything.'],
  wup: ['Wheel top: DISP', 'Changes what the screen shows: info, histogram, level or nothing.', ''],
  wright: ['Wheel right: ISO', 'Opens ISO. In playback it goes to the next photo.', ''],
  wdown: ['Wheel bottom: Exposure comp.', 'Brightens or darkens in P, A and S. In playback it shows many photos at once.', ''],
  wleft: ['Wheel left: Drive mode', 'Single, burst, self-timer and bracketing. In playback it goes to the previous photo.', ''],
  wmid: ['Centre button', 'Confirms a choice in menus. While shooting it can be given a job.', ''],
  play: ['Playback button', 'Shows your photos.', 'A half-press of the shutter button returns to shooting.'],
  c3: ['C3 / Delete button', 'Custom Button 3 when shooting. Deletes in playback.', ''],
  lens: [
    'Lens',
    'Turn the zoom ring for framing and the focus ring for manual focus.',
    'To attach it, match the two white marks and turn until it clicks.'
  ],
  release: [
    'Lens release button',
    'Hold it down and turn the lens to remove it.',
    'Turn the camera off first, and point it down so dust stays out.'
  ],
  lamp: [
    'Self-timer lamp / AF illuminator',
    'Blinks during the self-timer and helps focus in the dark.',
    'Turn the illuminator off at events.'
  ],
  mics: ['Built-in microphones', 'Record stereo sound for video.', 'Keep your fingers clear of them.'],
  grip: [
    'Grip',
    'Your right hand holds the camera here. The battery sits inside it, behind a door underneath.',
    'Curl three fingers around it and keep the index finger on the shutter button.'
  ],
  mic: [
    'Microphone socket',
    'For an external microphone with a 3.5 mm plug. The built-in microphones switch off by themselves.',
    'It is behind the upper flap, together with USB-C.'
  ],
  usb: [
    'USB-C socket',
    'Charges the battery inside the camera and copies photos to a computer.',
    'Use a USB-C cable and a charger with USB Power Delivery (USB-PD). Neither is in the box.'
  ],
  card: [
    'Memory card slot',
    'Takes one SD card, behind its own door between the two flaps.',
    'Push the card in until it clicks. To take it out, wait until the access lamp is off, then press the card once.'
  ],
  phones: [
    'Headphone socket',
    'Lets you hear the sound while you record video. It takes a 3.5 mm plug.',
    'It is behind the lower flap, together with HDMI.'
  ],
  hdmi: [
    'HDMI socket',
    'Shows the picture on a TV or an external monitor.',
    'It is the smallest HDMI size, called micro HDMI or type D. Check the cable before you buy it.'
  ],
  strap: [
    'Strap eyelet',
    'Holds the shoulder strap. There is one on each side of the camera.',
    'Pull hard on the strap before you trust it with the camera.'
  ],
  batt: [
    'Battery door',
    'Slide the switch to open it. The battery pushes a small lever aside and locks in place.',
    'Turn the camera off before you take the battery out. To release it, move the lever.'
  ],
  tripod: [
    'Tripod socket',
    'Holds a tripod plate with a standard 1/4-inch screw.',
    'The screw must be shorter than 5.5 mm. A longer one can damage the camera.'
  ]
};
/* [what to do, part key]. Each prompt has one clear answer. */
export const BUTTON_HUNT = [
  ['Take the photo', 'shutter'],
  ['Turn the camera on', 'power'],
  ['Look at your photos', 'play'],
  ['Switch from A to M', 'mode'],
  ['Change ISO', 'wright'],
  ['Start recording video', 'movie'],
  ['Open the 12 favourites', 'fn'],
  ['Delete a photo you are viewing', 'c3'],
  ['Confirm a menu choice', 'wmid'],
  ['Switch from photo to video', 'still'],
  ['Brighten the photo in A mode', 'wdown'],
  ['Start a burst', 'wleft'],
  ['See the histogram', 'wup'],
  ['Change the focus area', 'c2'],
  ['Focus without the shutter button', 'afon'],
  ['Set the 2 second self-timer', 'wleft'],
  ['Recall your saved setup 1', 'mode'],
  ['Send a photo to your phone from playback', 'fn'],
  ['Press the custom button on the thumb rest', 'c1'],
  ['Turn the dial for your thumb', 'rdial'],
  ['Enlarge a photo in playback', 'afon'],
  ['Turn the dial for your index finger', 'fdial'],
  ['Format a new card', 'menu'],
  ['Sharpen the viewfinder for your eyesight', 'dio'],
  ['Attach a flash', 'shoe'],
  ['The monitor went black. Check what is covered', 'sensor'],
  ['Put in a memory card', 'card'],
  ['Charge the battery inside the camera', 'usb'],
  ['Plug in an external microphone', 'mic'],
  ['Listen to the sound while you film', 'phones'],
  ['Show the picture on a TV', 'hdmi'],
  ['Change the battery', 'batt'],
  ['Fix the camera to a tripod', 'tripod'],
  ['Take off the lens', 'release'],
  ['Find the lamp that blinks during the self-timer', 'lamp']
];
export const SPECS = [
  [
    'Sensor',
    'APS-C, 23.3 × 15.5 mm, 26 megapixels',
    'About five times the area of a typical main phone sensor. Enough for large prints and heavy cropping.'
  ],
  [
    'ISO',
    '100 to 32000, expandable to 50 and 102400',
    'Comfortable up to about 6400, which is also where Auto ISO stops until you change it.'
  ],
  ['Shutter', '30 s to 1/4000 mechanical, 1/8000 electronic', 'Also Bulb, for exposures as long as you like.'],
  [
    'Burst',
    'Up to about 11 frames per second',
    'Enough for sport and pets. By Sony’s figures one burst holds about 59 compressed RAW photos, 44 with RAW & JPEG or 23 lossless RAW photos before it slows down.'
  ],
  ['Stabilization', 'In the body, works with every lens', 'Steadies your hands, not your subject.'],
  ['Autofocus', 'AI recognition of people, animals, birds, insects, cars, trains and airplanes', 'The strongest reason to buy this body.'],
  ['Flash', 'No built-in flash. Sync at 1/160', 'You need an external flash for the shoe.'],
  ['Video', '4K up to 120 fps with NTSC or 100 fps with PAL, cropped at those speeds', 'Far beyond a beginner’s needs.'],
  ['Viewfinder', '2.36 million dots', 'Clear, not the biggest.'],
  ['Card', 'One SD slot, UHS-II', 'A V30 card is fine for photos and basic 4K. Back up often, because there is no second slot.'],
  [
    'Battery',
    'NP-FZ100',
    'A large battery for a camera this size. It charges inside the camera over USB-C. A spare is still wise for a full day.'
  ],
  ['Weight', '493 g with battery and card', 'About two and a half phones, before the lens.']
];
