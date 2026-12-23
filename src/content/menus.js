/* The menus of the a6700, and what the useful items do. */

/* Menu names and order: Sony ILC-6700 Help Guide, stills view. Explanations are original. */
export const MENU = [
  ['Main', []],
  [
    'Shooting',
    [
      [
        'Image Quality/Rec',
        [
          'JPEG/HEIF Switch',
          'File Format',
          'RAW File Type',
          'JPEG Quality',
          'HEIF Quality',
          'JPEG Image Size',
          'HEIF Image Size',
          'Aspect Ratio',
          'Movie Settings',
          'Long Exposure NR',
          'High ISO NR',
          'HLG Still Image',
          'Color Space',
          'Lens Compensation'
        ]
      ],
      ['Media', ['Format', 'Recover Image DB', 'Display Media Info.']],
      ['File', ['File/Folder Settings', 'Select REC Folder', 'Create New Folder', 'Copyright Info', 'Write Serial Number']],
      ['Shooting Mode', ['Auto/Scene Selection', 'Recall Camera Setting', 'Camera Set. Memory', 'Reg. Custom Shoot Set']],
      ['Drive Mode', ['Drive Mode', 'Bracket Settings', 'Interval Shoot Func.']],
      [
        'Shutter/Silent',
        ['Silent Mode Settings', 'Shutter Type', 'e-Front Curtain Shut.', 'Release w/o Lens', 'Release w/o Card', 'Anti-flicker Set.']
      ],
      ['Image Stabilization', ['SteadyShot', 'SteadyShot Adjust.', 'Focal Length']],
      ['Zoom', ['Zoom', 'Zoom Range', 'Custom Key Z. Speed', 'Remote Zoom Speed']],
      ['Shooting Display', ['Grid Line Display', 'Grid Line Type', 'Live View Display Set.']]
    ]
  ],
  [
    'Exposure/Color',
    [
      ['Exposure', ['BULB Timer Settings', 'ISO', 'ISO Range Limit', 'ISO AUTO Min. SS']],
      ['Exposure Comp.', ['Exposure Comp.', 'Exposure step', 'Exposure Std. Adjust']],
      ['Metering', ['Metering Mode', 'Face Priority in Multi Metering', 'Spot Metering Point', 'AEL w/ Shutter']],
      [
        'Flash',
        [
          'Flash Mode',
          'Flash Comp.',
          'Exp.comp.set',
          'Wireless Flash',
          'Red Eye Reduction',
          'External Flash Set.',
          'Reg. Flash Shooting Set'
        ]
      ],
      ['White Balance', ['White Balance', 'Priority Set in AWB', 'Shutter AWB Lock']],
      ['Color/Tone', ['D-Range Optimizer', 'Creative Look', 'Picture Profile', 'Soft Skin Effect']],
      ['Zebra Display', ['Zebra Display', 'Zebra Level']]
    ]
  ],
  [
    'Focus',
    [
      [
        'AF/MF',
        [
          'Focus Mode',
          'Priority Set in AF-S',
          'Priority Set in AF-C',
          'AF Tracking Sensitivity',
          'AF Illuminator',
          'Aperture Drive in AF',
          'AF w/ Shutter',
          'Full Time DMF',
          'Pre-AF'
        ]
      ],
      [
        'Focus Area',
        [
          'Focus Area',
          'Focus Area Limit',
          'Switch V/H AF Area',
          'Focus Area Color',
          'AF Area Registration',
          'Del. Regist. AF Area',
          'AF Area Auto Clear',
          'Area Disp. dur Tracking',
          'AF-C Area Display',
          'Phase Detect. Area',
          'Circ. of Focus Point',
          'AF Frame Move Amt'
        ]
      ],
      [
        'Subject Recognition',
        [
          'Subject Recog in AF',
          'Recognition Target',
          'Recog Trgt Select Set',
          'Right/Left Eye Select',
          'Sbj Recog Frm Disp.',
          'Face Memory',
          'Regist. Face Priority'
        ]
      ],
      ['Focus Assistant', ['Auto Magnifier in MF', 'Focus Magnifier', 'Focus Magnif. Time', 'Initial Focus Mag.', 'AF in Focus Mag.']],
      ['Peaking Display', ['Peaking Display', 'Peaking Level', 'Peaking Color']]
    ]
  ],
  [
    'Playback',
    [
      ['Playback Target', ['View Mode']],
      ['Magnification', ['Enlarge Image', 'Enlarge Initial Mag.', 'Enlarge Initial Position']],
      ['Selection/Memo', ['Protect', 'Rating', 'Rating Set(Custom Key)']],
      ['Delete', ['Delete', 'Delete pressing twice', 'Delete confirm.']],
      ['Edit', ['Crop', 'Rotate', 'Photo Capture', 'JPEG/HEIF Switch']],
      ['Viewing', ['Cont. Play for Interval', 'Play Speed for Interval', 'Slide Show']],
      [
        'Playback Option',
        ['Image Index', 'Display as Group', 'Display Rotation', 'Focus Frame Display', 'Disp Specified Time Img.', 'Image Jump Setting']
      ]
    ]
  ],
  [
    'Network',
    [
      [
        'Cnct./PC Remote',
        [
          'Smartphone Connection',
          'PC Remote Function',
          'Select on Cam & Send',
          'Reset Transfer Status',
          'Cnct. while Power OFF',
          'Remote Shoot Setting'
        ]
      ],
      ['Streaming', ['USB Streaming']],
      ["Creators' Cloud", ['Cloud Connection', 'Cloud Information']],
      ['Wi-Fi', ['Wi-Fi Connect', 'WPS Push', 'Access Point Set.', 'Wi-Fi Frequency Band', 'Display Wi-Fi Info.', 'SSID/PW Reset']],
      ['Bluetooth', ['Bluetooth Function', 'Pairing', 'Manage Paired Device', 'Bluetooth Rmt Ctrl', 'Disp Device Address']],
      ['Wired LAN', ['IP Address Setting', 'Display Wired LAN Info.']],
      ['USB-LAN/Tethering', ['USB-LAN Connection', 'USB-LAN Disconnection', 'Tethering Connection', 'Tethering Disconnection']],
      [
        'Network Option',
        [
          'Airplane Mode',
          'Edit Device Name',
          'Import Root Certificate',
          'Access Authen. Settings',
          'Access Authen. Info',
          'Wi-Fi Direct Settings',
          'Reset Network Set.'
        ]
      ]
    ]
  ],
  [
    'Setup',
    [
      ['Area/Date', ['Language', 'Area/Date/Time Setting', 'NTSC/PAL Selector']],
      ['Reset/Save Settings', ['Setting Reset', 'Save/Load Settings']],
      [
        'Operation Customize',
        [
          'Custom Key/Dial Set.',
          'Custom Key Setting',
          'Fn Menu Settings',
          'Different Set for Still/Mv',
          'DISP (Screen Disp) Set',
          'REC w/ Shutter',
          'Zoom Ring Rotate'
        ]
      ],
      ['Dial Customize', ['Custom Key/Dial Set.', 'My Dial Settings', 'Av/Tv Rotate', 'Dial / Wheel Lock']],
      ['Touch Operation', ['Touch Operation', 'Touch Panel/Pad', 'Touch Panel Settings', 'Touch Pad Settings']],
      ['Accessibility', ['Screen Reader']],
      [
        'Finder/Monitor',
        [
          'Select Finder/Monitor',
          'Monitor Brightness',
          'Viewfinder Bright.',
          'Finder Color Temp.',
          'Display Quality',
          'Finder Frame Rate',
          'Monitor Flip Direction'
        ]
      ],
      [
        'Display Option',
        [
          'TC/UB Disp. Setting',
          'Gamma Display Assist',
          'Gamma Disp. Assist Typ.',
          'Display LUT',
          'Remain Shoot Display',
          'Auto Review',
          'Shoot Mode Sel. Screen'
        ]
      ],
      ['Power Setting Option', ['Auto Monitor OFF', 'Power Save Start Time', 'Power Save by Monitor', 'Auto Power OFF Temp.']],
      ['Sound Option', ['Volume Settings', '4ch Audio Monitoring', 'Audio signals']],
      ['USB', ['USB Connection Mode', 'USB LUN Setting', 'USB Power Supply']],
      ['External Output', ['HDMI Resolution', 'HDMI Output Settings', 'HDMI Info. Display', 'CTRL FOR HDMI']],
      [
        'Setup Option',
        [
          'Video Light Mode',
          'Sensor Cleaning',
          'Auto Pixel Mapping',
          'Pixel Mapping',
          'Version',
          'Display Serial Number',
          'Privacy Notice',
          'Certification Logo'
        ]
      ]
    ]
  ],
  ['My Menu', [['My Menu Setting', ['Add Item', 'Sort Item', 'Delete Item', 'Delete Page', 'Delete All', 'Display From My Menu']]]]
];
MENU[0][1] = [
  [
    'Main 1',
    [
      'Shutter Speed',
      'Aperture',
      'Exposure Comp.',
      'ISO',
      'Format',
      'File Format',
      'RAW File Type',
      'JPEG Quality/HEIF Quality',
      'JPEG Image Size/HEIF Image Size',
      'Aspect Ratio',
      'Shoot Mode',
      'Drive Mode',
      'Flash Mode',
      'Flash Comp.',
      'Wireless Flash',
      'White Balance',
      'Focus Mode',
      'Focus Area',
      'Remaining battery level'
    ]
  ]
]; // the Main page for stills, in Sony's order
export const MENU_NOTES = {
  // what the useful items do
  'Shutter Speed': 'How long the sensor sees light. You set it in S and M.',
  Aperture: 'The f-number. You set it in A and M.',
  'Shoot Mode': 'Shows or changes the exposure mode, such as P, A, S or M.',
  'JPEG Quality/HEIF Quality': 'How much the finished photo is compressed. Storage is cheap, so go high.',
  'JPEG Image Size/HEIF Image Size': 'How many pixels the finished photo has. L keeps them all.',
  'Remaining battery level': 'Shows how full the battery is. There is nothing to set.',
  'JPEG/HEIF Switch':
    'Which finished format the camera makes. JPEG opens everywhere. HEIF has smoother tones, but some programs cannot open it.',
  'HEIF Quality': 'Only used when the JPEG/HEIF Switch is set to HEIF.',
  'JPEG Image Size': 'How many pixels a JPEG has. L keeps them all.',
  'HLG Still Image': 'Makes HEIF photos for HDR screens. Leave it off at first.',
  'Movie Settings': 'Frame rate and quality for video. The rates on offer depend on NTSC/PAL Selector.',
  'File Format': 'JPEG, RAW, or both. Start with RAW & JPEG.',
  'RAW File Type': 'Compressed is small and fast. Lossless Compressed keeps every bit.',
  'JPEG Quality': 'Extra fine or Fine. Storage is cheap, so go high.',
  'Aspect Ratio': '3:2 uses the whole sensor. You can crop later.',
  'Long Exposure NR': 'Takes a second dark frame to remove hot pixels. Doubles the waiting time.',
  'High ISO NR': 'Smooths grain in JPEGs only.',
  'Lens Compensation': 'Corrects dark corners and distortion. Leave on Auto.',
  Format: 'Erases the card and prepares it for this camera.',
  'Copyright Info': 'Writes your name into every file.',
  'Camera Set. Memory': 'Stores the current setup in 1, 2 or 3 on the mode dial.',
  'Recall Camera Setting': 'Loads a setup you stored.',
  'Drive Mode': 'Single, continuous, self-timer or bracketing.',
  'Bracket Settings': 'Order and self-timer for bracketed frames.',
  'Interval Shoot Func.': 'Takes a photo every few seconds, for time-lapses.',
  'Silent Mode Settings': 'No shutter sound. Uses the electronic shutter.',
  'Shutter Type': 'Mechanical is safest for movement. Electronic is silent and reaches 1/8000.',
  'Release w/o Card': 'Set to Disable so you never shoot without a card.',
  'Anti-flicker Set.': 'Avoids dark bands and uneven frames under lamps.',
  SteadyShot: 'Moves the sensor to cancel your hand shake.',
  'Grid Line Display': 'Shows lines for composing.',
  'Grid Line Type': 'Rule of Thirds is the useful one.',
  'Live View Display Set.': 'Setting Effect ON previews your exposure on the screen.',
  'Zoom Range': 'Optical only keeps full quality.',
  ISO: 'A fixed value or ISO AUTO. To change how high Auto ISO may go, choose ISO AUTO, press right on the control wheel and set ISO AUTO Maximum. It starts at 6400.',
  'ISO Range Limit':
    'Limits the values you can pick by hand. The ceiling for Auto ISO is somewhere else: ISO, then ISO AUTO, then right on the control wheel.',
  'ISO AUTO Min. SS': 'In P and A: the shutter speed at which Auto ISO starts to climb instead of letting the shutter get slower.',
  'Exposure Comp.': 'Brighter or darker than the meter suggests.',
  'Exposure step': 'Third stops or half stops.',
  'Metering Mode': 'Which part of the frame is measured.',
  'Face Priority in Multi Metering': 'Exposes for faces when it finds them.',
  'Flash Mode': 'When and how an attached flash fires.',
  'Flash Comp.': 'Flash power, separate from the background.',
  'Wireless Flash': 'Fires a compatible flash that is not on the camera.',
  'White Balance': 'Corrects the colour of the light.',
  'Priority Set in AWB': 'Ambience keeps warm light warm. White makes it neutral.',
  'D-Range Optimizer': 'Lifts shadows in JPEGs.',
  'Creative Look': 'Colour and contrast style for JPEGs.',
  'Picture Profile': 'Colour setup for video grading.',
  'Zebra Display': 'Stripes over areas of a chosen brightness.',
  'Zebra Level': '100+ warns about lost highlights.',
  'Focus Mode': 'AF-S, AF-A, AF-C, DMF or MF.',
  'Priority Set in AF-C': 'Speed, focus or a balance between them.',
  'AF Tracking Sensitivity': 'How quickly focus jumps to a new subject. 3 is standard.',
  'AF Illuminator': 'A small lamp that helps focus in the dark. Turn it off at events.',
  'AF w/ Shutter': 'Off means only AF-ON focuses: back-button focus.',
  'Focus Area': 'Where in the frame the camera looks.',
  'Focus Area Limit': 'Hides areas you never use.',
  'Switch V/H AF Area': 'Remembers a different point for vertical shots.',
  'Focus Area Color': 'White or red frame.',
  'Subject Recog in AF': 'Turns subject recognition on or off.',
  'Recognition Target': 'Human, animals, birds, insects, cars and trains, or airplanes.',
  'Right/Left Eye Select': 'Which eye to prefer.',
  'Face Memory': 'Registers faces to give them priority.',
  'Auto Magnifier in MF': 'Enlarges the view when you turn the focus ring.',
  'Focus Magnifier': 'Enlarges the view to check focus.',
  'Peaking Display': 'Outlines sharp edges in colour for manual focus.',
  'Peaking Color': 'Red, yellow, blue or white.',
  Protect: 'Stops a photo being deleted by accident.',
  Rating: 'Give stars in the camera to choose faster later.',
  'Display as Group': 'Folds bursts into one stack.',
  'Focus Frame Display': 'Shows where focus was when you review a photo.',
  Crop: 'Saves a cropped copy.',
  'Smartphone Connection': 'Pairs with Creators’ App.',
  Pairing: 'Pairs the camera with a phone or a Bluetooth remote.',
  'Select on Cam & Send': 'Pick photos on the camera and send them to your phone.',
  'Airplane Mode': 'Turns all radio off. Saves battery.',
  'Bluetooth Rmt Ctrl': 'Allows a Bluetooth remote.',
  Language: 'Menu language.',
  'Area/Date/Time Setting': 'Set this first so photos sort correctly.',
  'NTSC/PAL Selector':
    'Decides which video frame rates you can choose. PAL gives 25, 50 and 100p and suits 50 Hz mains power. NTSC gives 24, 30, 60 and 120p and suits 60 Hz. Matching your mains power avoids flicker under lamps.',
  'Setting Reset': 'Back to factory settings.',
  'Save/Load Settings': 'Backs up your setup to a card.',
  'Custom Key/Dial Set.': 'Choose what buttons and dials do.',
  'Fn Menu Settings': 'Choose the 12 items in the Fn menu.',
  'DISP (Screen Disp) Set': 'Choose which screens the DISP button cycles through.',
  'My Dial Settings': 'Three alternative sets of dial functions.',
  'Dial / Wheel Lock': 'Locks the dials with a long press of Fn.',
  'Touch Operation': 'Turns the touchscreen on or off.',
  'Touch Panel Settings': 'Choose what a tap does, such as Touch Focus.',
  'Select Finder/Monitor': 'Auto switches when your eye comes near.',
  'Monitor Brightness': 'Use Sunny Weather outdoors.',
  'Auto Review': 'How long a photo shows after shooting. Off keeps you in the moment.',
  'Power Save Start Time': 'How soon the camera sleeps.',
  'Audio signals': 'Beeps and electronic shutter sound.',
  'USB Power Supply': 'Lets a USB-C cable power the camera while it is on. The battery charges only while the camera is off.',
  'Sensor Cleaning': 'Shakes off dust. Run it now and then.',
  Version: 'Shows the firmware version.',
  'Add Item': 'Puts a setting on your own menu page.'
};
export const MENU_QUESTS = [
  // [task, tab, item, {also: other correct routes}]. Keep the order: progress is stored by position
  ['Show rule-of-thirds lines on the screen', 'Shooting', 'Grid Line Display'],
  ['Shoot RAW & JPEG together', 'Shooting', 'File Format', { also: [['Main', 'File Format']] }],
  ['Prepare a new memory card', 'Shooting', 'Format', { also: [['Main', 'Format']] }],
  ['Stop the camera firing with no card inside', 'Shooting', 'Release w/o Card'],
  ['Keep people sharp: set the slowest shutter Auto ISO may use', 'Exposure/Color', 'ISO AUTO Min. SS'],
  ['Change the highest value Auto ISO may use', 'Exposure/Color', 'ISO', { also: [['Main', 'ISO']] }],
  ['Warn about blown highlights with stripes', 'Exposure/Color', 'Zebra Display'],
  ['Measure only a small part of the frame', 'Exposure/Color', 'Metering Mode'],
  ['Switch from people to birds for eye detection', 'Focus', 'Recognition Target'],
  ['Outline sharp edges for manual focus', 'Focus', 'Peaking Display'],
  ['Set up back-button focus', 'Focus', 'AF w/ Shutter'],
  ['Turn off the orange focus lamp for a wedding', 'Focus', 'AF Illuminator'],
  ['Store this whole setup on the mode dial', 'Shooting', 'Camera Set. Memory'],
  ['Change what the C1 button does', 'Setup', 'Custom Key/Dial Set.'],
  ['Choose your own 12 Fn items', 'Setup', 'Fn Menu Settings'],
  ['Turn SteadyShot off for the tripod', 'Shooting', 'SteadyShot'],
  ['Silence the beeps', 'Setup', 'Audio signals'],
  ['Pair the camera with your phone', 'Network', 'Smartphone Connection', { also: [['Network', 'Pairing']] }],
  ['Shoot silently in a museum', 'Shooting', 'Silent Mode Settings'],
  ['Set the time after a flight', 'Setup', 'Area/Date/Time Setting'],
  ['Put a setting on your personal page', 'My Menu', 'Add Item'],
  ['Give JPEGs a film-like style', 'Exposure/Color', 'Creative Look'],
  ['Check the firmware version', 'Setup', 'Version'],
  ['Stop uneven brightness under gym lamps', 'Shooting', 'Anti-flicker Set.']
];
