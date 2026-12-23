/* Checklists: setup day, the first hour with the camera, and what to buy. */

export const SETUP_STEPS = [
  [
    'Charge the battery fully',
    'Put the NP-FZ100 in the camera, switch the camera <b>off</b> and connect a USB-PD charger of 18 W or more to the USB-C socket. The orange lamp goes out when it is full. That takes about three hours with a 27 W charger, and longer with a weaker one. Sony’s list of box contents shows no charger and no cable, so check the box first.'
  ],
  ['Adjust the diopter', 'Look through the viewfinder and turn the small dial until the numbers are crisp.'],
  [
    'Set area, date and time',
    'Setup → Area/Date. For video, set NTSC/PAL Selector there too: PAL if your mains power is 50 Hz, NTSC if it is 60 Hz.'
  ],
  ['Insert and format the card', 'Shooting → Media → Format'],
  ['File format: RAW & JPEG', 'Shooting → Image Quality/Rec → File Format'],
  ['Release w/o Card: Disable', 'Shooting → Shutter/Silent. It starts on Enable, which lets you shoot without saving anything.'],
  ['Grid lines on', 'Shooting → Shooting Display → Grid Line Display'],
  [
    'Auto ISO with a ceiling of 6400',
    'Exposure/Color → Exposure → ISO → ISO AUTO, then press right on the control wheel → ISO AUTO Maximum. A new camera already uses 6400, so just check it. Raise it to 12800 if you often shoot in dim rooms.'
  ],
  ['ISO AUTO Min. SS: 1/125', 'Exposure/Color → Exposure → ISO AUTO Min. SS'],
  ['Zebra on, level 100+', 'Exposure/Color → Zebra Display'],
  ['Focus mode AF-C', 'Focus → AF/MF → Focus Mode'],
  ['Focus area Wide, then try Tracking', 'Focus → Focus Area'],
  ['Subject recognition on, target Human', 'Focus → Subject Recognition'],
  [
    'Touch focus on',
    'Setup → Touch Operation → Touch Operation: On. Then Touch Panel Settings → Shooting Screen → Touch Func. in Shooting: Touch Focus.'
  ],
  ['Beeps off', 'Setup → Sound Option → Audio signals'],
  ['Pair with Creators’ App', 'Network → Cnct./PC Remote → Smartphone Connection'],
  ['Check for a firmware update', 'Setup → Setup Option → Version, compared with Sony’s support page'],
  ['Mode dial on A, f/4, and go outside', 'The most important step.']
]; // keep the order: ticks are stored by position
/* Keep the order and add at the end, ticks are stored by position */
export const SHOPPING_LIST = [
  ['Body', 'a6700, new or lightly used from a shop with returns. Check for a newer model and today’s price before you buy'],
  ['Lens', 'One. See the list in the Lens Lab, under Camera'],
  ['SD card', 'Two 64 or 128 GB cards, V30 or faster'],
  ['Spare battery', 'NP-FZ100'],
  ['Strap', 'Wider than the one in the box'],
  ['Blower and cloth', 'The only cleaning tools you need at first'],
  ['Bag insert', 'Padding for a bag you already carry'],
  ['Backup drive', 'Before the first trip, not after'],
  [
    'USB-C cable and USB-PD charger',
    'Check the box contents. Sony’s own list shows no charger and no cable. You need 18 W (9 V, 2 A) or more'
  ]
];
export const CAN_WAIT = [
  'UV filters for every lens',
  'A big tripod (a small one or a wall is fine)',
  'A second and third lens',
  'A flash',
  'Presets and paid editing software'
];
/* The first hour with the camera. Keep the order: ticks are stored by position. {id, t title, d what to do, v body view ('left', 'bottom', 'back', 'top', 'front'), k part key to highlight, may be missing} */
export const FIRST_HOUR = [
  {
    id: 'f1',
    t: 'Open the box',
    v: 'front',
    d: 'Clear a table and lay everything out. Sony lists the camera, an NP-FZ100 battery, a shoulder strap, an eyepiece cup, a body cap, a shoe cap and printed guides. A kit adds a lens. There is no charger and no USB cable on that list, so have both ready, and an SD card too.'
  },
  {
    id: 'f2',
    t: 'Put the battery in',
    v: 'bottom',
    k: 'batt',
    d: 'Turn the camera over and open the door under the grip. Slide the battery in, contacts first, and push the small lock lever aside with its edge until it clicks. It fits only one way, so never force it. Close the door.'
  },
  {
    id: 'f3',
    t: 'Start charging',
    v: 'left',
    k: 'usb',
    d: 'Leave the camera switched off, because it does not charge while it is on. Connect a USB-PD charger of 18 W or more to the USB-C socket. An orange lamp shows that it is charging and goes out when the battery is full. An empty battery takes about three hours with a 27 W charger, and longer with a weaker one. Do the next two steps while you wait. If it already holds some charge, carry on now and finish charging tonight.'
  },
  {
    id: 'f4',
    t: 'Attach the strap',
    v: 'left',
    k: 'strap',
    d: 'Thread the strap through the eyelets on both sides of the camera and back through its buckles. Pull hard on it to test it. From now on, put the strap around your neck or wrist first and take the grip second.'
  },
  {
    id: 'f5',
    t: 'Put the card in',
    v: 'left',
    k: 'card',
    d: 'Open the card door on the left side. Slide the SD card in, contacts first, until it clicks. If it stops early, take it out and turn it round. Never push hard. To take a card out later, wait until the access lamp is off, then press the card once.'
  },
  {
    id: 'f6',
    t: 'Put the lens on',
    v: 'front',
    k: 'lens',
    d: 'Switch the camera off and unplug the cable. Loosen the rear cap of the lens. Point the front of the camera down so dust falls out, then take off the body cap. Line up the two white marks, one on the lens and one on the camera. Set the lens in flat and turn it gently clockwise, seen from the front, until it clicks. Do not hold the release button and do not force it. Never touch the sensor or the gold contacts.'
  },
  {
    id: 'f7',
    t: 'Switch it on',
    v: 'top',
    k: 'power',
    d: 'Take the cap off the front of the lens. Turn the ring around the shutter button to ON.'
  },
  {
    id: 'f8',
    t: 'Language and clock',
    v: 'back',
    k: 'wmid',
    d: 'Choose your language and press the centre of the control wheel. After the privacy notice, either connect your phone with Creators’ App, which can set the clock for you, or enter area, date and time yourself. Do not skip the clock: it is what sorts your photos.'
  },
  {
    id: 'f9',
    t: 'Format the card',
    v: 'back',
    k: 'menu',
    d: 'Press MENU and go to Shooting → Media → Format. This prepares the card for this camera and erases everything on it, so check that it holds nothing you need.'
  },
  {
    id: 'f10',
    t: 'Sharpen the viewfinder',
    v: 'back',
    k: 'dio',
    d: 'Look through the viewfinder and turn the small dial beside it until the numbers are crisp. If the dial is hard to reach, take the eyepiece cup off first. This changes what you see, never the photo.'
  },
  {
    id: 'f11',
    t: 'Let the camera think',
    v: 'top',
    k: 'mode',
    d: 'Set the lower ring to the photo symbol and the mode dial above it to Auto. P is fine too. Today you only learn how it feels.'
  },
  {
    id: 'f12',
    t: 'Take the first photo',
    v: 'top',
    k: 'shutter',
    d: 'Pick something that stands still in good light. Press the shutter button halfway and hold it there. When a green frame appears, squeeze the rest of the way down.'
  },
  {
    id: 'f13',
    t: 'Look at it enlarged',
    v: 'back',
    k: 'afon',
    d: 'Press the Playback button, then AF-ON to enlarge. Turn the control wheel to zoom and press its sides to move around. Turn a dial to see the same spot on the next photo. Press the shutter button halfway to go back to shooting.'
  },
  {
    id: 'f14',
    t: 'Where to go next',
    v: 'top',
    k: 'mode',
    d: 'Open “Setup day” in this section and work down the list once. Then turn the mode dial to A and start with the first assignment under Practice, “Real camera”. The lessons are there whenever something surprises you.'
  }
];
