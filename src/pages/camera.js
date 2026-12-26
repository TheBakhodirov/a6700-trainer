/* The a6700 section. */

import { cameraHead, cameraTabs } from '../body/camera-head.js';
import { checklist } from '../body/checklist.js';
import { firstHour } from '../body/first-hour.js';
import { fnPractice } from '../body/fn-practice.js';
import { menuQuests, questsDone } from '../body/menu-quests.js';
import { bodyTour } from '../body/tour.js';
import { SPECS } from '../content/body.js';
import { LENS_LIST } from '../content/lenses.js';
import { MENU_QUESTS } from '../content/menus.js';
import { SETUP_STEPS } from '../content/setup.js';
import { lensPage } from '../lens-lab/try-a-lens.js';
import { $, fromHtml } from '../lib/dom.js';
import { ownCameraSwitch } from '../ui/controls.js';
import { thumbnail } from '../ui/pictures.js';
import { section } from '../ui/section.js';

export function cameraPage(sub) {
  if (sub === 'lenses') {
    return lensPage('');
  }
  const T = cameraTabs();
  const cur = T.find(t => t[0] === sub) || T.find(t => t[0] === 'body');
  sub = cur[0];
  cameraHead(sub);
  if (sub === 'body') {
    const b = section(
      '',
      '<div class="two"><div class="x"></div><div><h2>Tap to explore</h2><p>Every control is a button. Start with the thumb area, because you will use it most.</p><p>When you know the names, test yourself against the clock.</p><a class="btn" href="#game-buttons">Play Button hunt</a></div></div>'
    );
    bodyTour($('.x', b));
    section(
      '',
      `<h2>And a lens on it</h2><div class="rows"><a class="pc" href="#a6700-lenses">${thumbnail('lookout').replace(/alt="[^"]*"/, 'alt=""')}<span><b>Lens Lab</b><small>Look through ${LENS_LIST.length} real lenses, compare two of them, and find out which one to buy first.</small></span></a></div>`
    );
  }
  if (sub === 'first') {
    const b = section('quest', '<h2>First hour</h2><div class="x"></div>');
    firstHour($('.x', b));
  }
  if (sub === 'menu') {
    const b = section(
      'quest',
      `<h2>Find it in the menus</h2><p class="soft">${questsDone()} of ${MENU_QUESTS.length} quests done.</p><div class="x"></div>`
    );
    menuQuests($('.x', b));
    const f = section(
      'wash',
      '<h2>Fn practice</h2><p>Twelve favourites on one screen. The layout on your camera can be changed under Fn Menu Settings.</p><div class="x"></div>'
    );
    fnPractice($('.x', f));
  }
  if (sub === 'setup') {
    const b = section(
      '',
      '<div class="les"><h2>Setup day</h2><p class="soft">About 30 minutes, once. Your ticks are saved.</p><div class="x"></div></div>'
    );
    checklist($('.x', b), 'set', SETUP_STEPS);
  }
  if (sub === 'recall') {
    section(
      '',
      `<h2>Three setups worth saving</h2><p class="soft">Set the camera as shown, then use Shooting → Shooting Mode → Camera Set. Memory. Turn the mode dial to 1, 2 or 3 to get it all back.</p><div class="grid">${[
        [
          '1',
          'People',
          ['A mode, f/2', 'Auto ISO 100 to 6400', 'ISO AUTO Min. SS 1/125', 'AF-C, Wide, target Human', 'Single or Lo burst']
        ],
        ['2', 'Action', ['S mode, 1/1000', 'Auto ISO 100 to 12800', 'AF-C, Tracking', 'Target Animal or Human', 'Continuous Shooting Hi']],
        ['3', 'Tripod', ['M mode, 1 s, f/8, ISO 100', 'AF-S, Spot', '2 second self-timer', 'SteadyShot off', 'Zebra 100+']]
      ]
        .map(
          r =>
            `<div><p class="big" style="margin:0 0 10px">${r[0]}</p><h3>${r[1]}</h3><ul style="padding-left:1.1em">${r[2].map(x => `<li>${x}</li>`).join('')}</ul></div>`
        )
        .join(
          ''
        )}</div><div class="tipb" style="margin-top:22px"><b>Where the two ISO settings are</b><p>Highest value Auto ISO may use: open ISO (right on the control wheel), pick ISO AUTO, press right on the control wheel, then set ISO AUTO Maximum. 100 to 6400 is the normal range, so you only change it for setup 2.</p><p>Slowest shutter speed Auto ISO may use: Exposure/Color → Exposure → ISO AUTO Min. SS.</p></div>`
    );
  }
  if (sub === 'specs') {
    section(
      '',
      `<h2>What the numbers mean</h2><dl>${SPECS.map(x => `<div><dt>${x[0]}</dt><dd><b>${x[1]}</b><br><span class="soft">${x[2]}</span></dd></div>`).join('')}</dl>`
    );
  }
  const o = section(
    sub === 'menu' ? '' : 'wash',
    '<div class="row sp"><div><h2 style="margin-bottom:.3em">Camera in your hands?</h2><p style="margin:0">Then this trainer changes with you. Today will suggest real assignments instead of phone missions.</p></div><div class="row o"></div></div>'
  );
  const q = $('.o', o);
  ownCameraSwitch(q);
  q.append(fromHtml('<a class="btn q s" href="#real">Real assignments</a>'));
  return cur[1];
}
