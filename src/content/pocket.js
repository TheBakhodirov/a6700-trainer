/* The pocket guide: cheat sheets, glossary, phone words and camera words. */

export const CHEAT_SHEETS = [
  [
    'People',
    'A',
    'f/1.8 to f/2.8',
    '1/125 or faster',
    'Auto to 6400',
    'AF-C, Human, Wide',
    'Soft light first. Nearest eye sharp. f/4 for groups of two rows.'
  ],
  [
    'Kids and pets',
    'S',
    'Auto',
    '1/1000',
    'Auto to 12800',
    'AF-C, Tracking',
    'Get low. Short bursts. Change the recognition target for animals. Set ISO AUTO Maximum to 12800 first.'
  ],
  ['Sport', 'S or M', 'Widest', '1/1000 to 1/2000', 'Auto', 'AF-C, Tracking, Hi burst', 'Stand where the action comes towards you.'],
  [
    'Wild animals',
    'S',
    'Auto',
    '1/1000, in flight 1/2000',
    'Auto',
    'AF-C, Animal or Bird, Hi burst',
    '200 mm or longer. Keep your distance, no flash. Step back if it keeps staring at you.'
  ],
  ['Landscape', 'A', 'f/8', 'Any, on a tripod', '100', 'AF-S, Spot', 'Protect the sky. Put something in the foreground.'],
  [
    'Rooms',
    'A',
    'f/8',
    'Any, on a tripod',
    '100',
    'AF-S, Spot',
    'Camera level, 10 to 16 mm. With a bright window take a bracket of five photos, 2 EV apart, and join them on a computer.'
  ],
  ['Buildings', 'A', 'f/8', 'Any, on a tripod', '100', 'AF-S, Spot', 'Hold the camera level, or walls lean. Step back, crop later.'],
  [
    'Blue hour',
    'A',
    'f/8',
    '1 to 15 s, on a tripod',
    '100',
    'AF-S, then switch to MF',
    '20 to 40 minutes after sunset. Compensation about −0.7 keeps the sky deep blue. 2 s timer.'
  ],
  [
    'Snow and beach',
    'A',
    'f/5.6 to f/8',
    '1/250 or faster',
    'Auto to 1600',
    'AF-C, Wide',
    'Compensation +1 on sand, up to +2 on snow, or white comes out grey. Zebra shows where white loses its detail.'
  ],
  ['Street', 'A', 'f/8', '1/250 or faster', 'Auto to 6400', 'AF-C, Wide', 'Set Min. SS to 1/250. Look for light, then wait.'],
  [
    'Night, handheld',
    'A',
    'Widest',
    '1/60 or faster',
    'Auto to 12800',
    'AF-S or AF-C, Zone',
    'Compensation about −1. Lean on something. Set ISO AUTO Maximum to 12800 first.'
  ],
  ['Night, tripod', 'M', 'f/8 to f/11', '5 to 20 s', '100', 'AF-S, then switch to MF', '2 s timer. SteadyShot off.'],
  ['Stars', 'M', 'Widest', '10 to 20 s', '1600 to 6400', 'MF on a bright star', 'Use a wide lens. Get far from town and moonlight.'],
  [
    'Waterfall',
    'S',
    'Auto',
    '1/500, 1/8 or 1 s',
    '100',
    'AF-S',
    '1/500 shows drops, 1/8 flow, 1 s silk. For 1 s by day: tripod and 6-stop ND filter. Dark rocks around it? Compensation about −1.'
  ],
  ['Silky water', 'S', 'Auto', '1/2 to 10 s', '100', 'AF-S', 'Tripod and ND filter. Wipe spray off the lens.'],
  ['Panning', 'S', 'Auto', '1/15 to 1/60', '100', 'AF-C, burst', 'Turn from the hips and follow through.'],
  ['Food', 'A', 'f/2.8 to f/4', '1/100', 'Auto to 3200', 'AF-S, Spot', 'Window light from the side or behind. No ceiling lamp.'],
  [
    'Close-ups',
    'A',
    'f/5.6 to f/11',
    '1/200, in wind 1/500',
    'Auto',
    'AF-C on insects, MF with peaking on still things',
    'Move your body to focus. Beware of your shadow.'
  ],
  [
    'Indoors with people',
    'A',
    'Widest',
    '1/125',
    'Auto to 12800',
    'AF-C, Human',
    'Move people towards a window or lamp. Set ISO AUTO Maximum to 12800 first.'
  ],
  [
    'Concert',
    'M',
    'Widest',
    '1/200',
    'Auto',
    'AF-C, Zone',
    'Spot metering on the face, or compensation around −2. Silent Mode, no flash. Talks and plays, too.'
  ],
  [
    'Video, PAL',
    'M, lower ring on movie',
    'f/4',
    '1/50 at 25p, 1/100 at 50p',
    'Auto',
    'AF-C, Human',
    'For places with 50 Hz mains power, such as Europe, Australia and most of Asia and Africa. PAL offers 25p, 50p and 100p. ND filter outdoors. Hold each shot for ten seconds.'
  ],
  [
    'Video, NTSC',
    'M, lower ring on movie',
    'f/4',
    '1/50 at 24p, 1/60 at 30p, 1/125 at 60p',
    'Auto',
    'AF-C, Human',
    'For places with 60 Hz mains power, such as North America. NTSC offers 24p, 30p, 60p and 120p. ND filter outdoors. Hold each shot for ten seconds.'
  ],
  [
    'Slow motion',
    'M, lower ring on S&Q',
    'f/2.8 to f/4',
    '1/200 at 100p, 1/250 at 120p',
    'Auto',
    'AF-C, Human',
    '100p needs PAL and 120p needs NTSC (Setup → Area/Date → NTSC/PAL Selector). In 4K the picture is cropped at these speeds, so step back. It needs a lot of light.'
  ]
];
export const GLOSSARY =
  'AE lock|Keeps the measured brightness fixed while you reframe.;AF illuminator|A small lamp on the front that helps the camera focus in the dark.;AF-A|Automatic AF. The camera switches between AF-S and AF-C by itself.;AF-C|Continuous autofocus. Keeps adjusting while you half-press.;AF-S|Single autofocus. Focuses once and locks.;Ambient light|The light already there, without flash.;Anti-flicker|Settings that avoid dark bands and uneven brightness under flickering lamps.;Aperture|The adjustable opening in the lens, written as an f-number.;Aperture Preview|Closes the lens to the f-number you set while you hold a button, so you can judge depth of field.;APS-C|The sensor size in the a6700, 23.3 × 15.5 mm.;ARW|The file ending of Sony RAW photos.;Aspect ratio|Width compared with height. Full sensor is 3:2.;Auto ISO|The camera chooses ISO within limits you set.;Back-button focus|Focusing with AF-ON instead of the shutter button.;Backlight|Light coming from behind the subject.;Bit rate|How much data one second of video uses. More keeps more detail and fills the card faster.;Blue hour|The time soon after sunset or just before sunrise, when the sky is deep blue.;Bokeh|The character of the out-of-focus blur.;Bounce flash|Pointing the flash at a ceiling or wall, so its light comes back large and soft.;Bracketing|Several frames at different settings, taken in a row.;Buffer|Fast memory that holds a burst until the card catches up.;Buffer length|How many photos one burst can hold before the camera slows down. On the a6700 about 44 with RAW & JPEG, by Sony’s figures.;Bulb|The shutter stays open for as long as you hold it.;Burst|Many frames per second while you hold the button.;Camera shake|Blur of the whole frame because the camera moved.;Clipping|Pure white or black with no detail left.;Compressed RAW|A smaller RAW file that gives up a little data you will rarely miss.;Compression, lens|Background looking larger and nearer when you shoot from further away with a long lens.;Contrast|The difference between dark and bright.;Creative Look|Sony’s colour styles for JPEG and video.;Creators’ App|Sony’s phone app. It sets the clock, copies photos and works as a remote control.;Crop factor|1.5 for APS-C. Multiply focal length to compare with full frame.;D-Range Optimizer|Lifts dark areas in JPEGs and leaves the bright ones alone.;Depth of field|The range of distances that looks sharp.;Diffraction|Slight softness across the whole frame at very small apertures.;Diopter|Eyesight adjustment for the viewfinder.;DMF|Autofocus, then fine-tuning by hand.;Drive mode|What one press does: one photo, a burst, a bracket or a photo with the self-timer.;Dynamic range|How much brightness difference one photo can hold.;E-mount|The lens fitting of the a6700. E lenses are made for APS-C and FE lenses for full frame. Both fit.;Equivalent exposure|Different settings that give the same brightness.;EVF|Electronic viewfinder.;EXIF|Settings and time stored inside a photo file.;Export|Saving a finished copy from an editor, at the size you need. The original stays unchanged.;Exposure|How much light was recorded.;Exposure compensation|Telling the camera to go brighter or darker than its meter.;Eye AF|Focusing on an eye that the camera has recognised.;f-number|Focal length divided by the opening. Smaller means wider.;FE lens|A Sony E-mount lens made for full frame. It works on the a6700 too.;Fill flash|A little flash that brightens the shadows, often in daylight.;Firmware|The software inside the camera. Sony publishes updates.;Flash compensation|Makes the flash stronger or weaker and leaves the background as it is.;Flash sync speed|The fastest shutter speed a flash can normally work with. It is 1/160 on the a6700.;Flicker|Bands or changes in brightness caused by lamps that pulse with the mains power.;Focal length|How narrow the view is, in millimetres.;Focus magnifier|Enlarges a small part of the view so you can check focus.;Focus peaking|Coloured outlines on sharp edges.;fps|Frames per second, for bursts and for video.;Frame rate|How many pictures a video shows per second, such as 24, 25, 30, 50 or 60.;Full frame|A 36 × 24 mm sensor.;Golden hour|Warm, low sun after sunrise and before sunset.;Grading|Adjusting the colour and contrast of video after filming.;HDR|High dynamic range. Shows or combines more brightness difference than a normal photo can.;HEIF|A newer photo format than JPEG, with smoother tones at a small size. Some programs cannot open it.;High-speed sync|A flash mode for shutter speeds faster than the sync speed. It makes the flash weaker.;Highlights|The brightest parts of a photo.;Histogram|A graph of dark to bright pixels.;HLG|Hybrid Log-Gamma. A kind of HDR for photos and video, meant for HDR screens.;Hot shoe|The mount on top for a flash or microphone.;IBIS|In-body image stabilization. Sony calls it SteadyShot.;ISO|How strongly the sensor signal is amplified.;JPEG|A finished, compressed photo.;Kit lens|The zoom lens sold together with a camera.;Lead room|Space in front of a moving or looking subject.;Lens hood|A shade on the front of the lens that keeps stray light out.;Life size, 1:1|On the sensor, the picture of a thing is as large as the thing itself. At 1:2 it is half as large.;Live View|The picture on the screen or in the viewfinder before you shoot.;Long exposure|A slow shutter speed, often seconds.;Lossless compressed RAW|A RAW file made smaller without losing anything. It is larger than compressed RAW, so bursts are shorter.;LUT|Lookup table. A ready-made colour conversion for video, often used with Log.;Macro|Photographing small things close up.;Metering|How the camera measures brightness.;Middle grey|The medium brightness a light meter aims for.;ND filter|Dark glass that cuts light without changing colour.;Noise|Random grain, strongest in dark areas and at high ISO.;NTSC and PAL|Two video systems. On the a6700, NTSC offers 24, 30, 60 and 120p, and PAL offers 25, 50 and 100p.;Open shade|Shadow with open sky in front of it. The light there is soft and even.;OSS|Optical SteadyShot. Stabilization built into a Sony lens.;Panning|Following a moving subject during a slow exposure.;Peaking|See focus peaking.;Perspective|How large near things look compared with far things. It depends on where you stand.;Picture Profile|Sets of colour and contrast for video.;Prime lens|A lens that does not zoom.;RAW|Unprocessed sensor data with the most room for editing.;Rolling shutter|Bent shapes from the electronic shutter with fast movement.;Rule of thirds|Placing subjects on lines that divide the frame in three.;S&Q|Slow and quick motion video.;S-Cinetone|A Sony look for video with natural skin tones. It needs no grading.;S-Log|A flat, grey-looking video setting that keeps a wide range of brightness for grading. S-Log3 is the usual one.;Self-timer|Delays the shot by 2, 5 or 10 seconds.;Sensor|The chip that records light.;Shadows|The darkest parts of a photo.;Shutter speed|How long the sensor collects light.;Spot metering|Measures the light in one small circle only.;Starburst|Star-shaped rays around small lights at high f-numbers.;SteadyShot|Sony’s name for image stabilization.;Stop|A doubling or halving of light.;Stopping down|Choosing a higher f-number.;Subject recognition|Autofocus that finds people, animals, vehicles and, where it can, their eyes.;Telephoto|A long, narrow-view lens.;Time-lapse|Photos taken seconds apart and played back as a fast video.;Tracking|Autofocus that follows one subject around the frame.;TTL|Through the lens. The camera measures the flash through the lens and sets its power for you.;UHS-II|A faster kind of SD card with a second row of contacts.;V30|A speed mark on SD cards: at least 30 megabytes per second of steady writing.;Vignetting|Darker corners.;White balance|Correcting the colour of the light.;Wide open|Using the lens at its smallest f-number.;XAVC S|One of Sony’s video file formats. Most computers and programs can open it.;Zebra|Stripes over very bright areas.;Zone focus|Focus set by hand to one distance, with a small aperture, so that everything around that distance is sharp. The focus area Zone is something else.;Zoom lens|A lens with a range of focal lengths.'
    .split(';')
    .map(x => x.split('|'));
export const PHONE_TO_CAMERA = [
  ['Tap to focus', 'Touch Focus, or half-press with a Spot'],
  ['Sun slider', 'Exposure compensation'],
  ['Portrait mode', 'A mode at f/1.4 to f/2.8'],
  ['Night mode', 'Wide aperture, higher ISO, or a tripod'],
  ['Live Photo long exposure', 'S mode at 1 s, tripod and ND filter'],
  ['Burst', 'Drive Mode, Continuous'],
  ['1×, 2×, 3× buttons', '16 mm, 35 mm, 50 mm lenses'],
  ['HDR', 'RAW with lifted shadows, or bracketing'],
  ['Filters', 'Creative Look'],
  ['AE/AF lock', 'Half-press in AF-S, or AEL on a custom button'],
  ['Slow motion', 'S&Q on the ring under the mode dial'],
  ['Pro mode', 'M']
];
