/* “Repair this photo”: the last step of the daily review. First one says what went wrong, then one takes the photo again. */

import { drawInto } from '../camera/draw-into.js';
import { mountCamera } from '../camera/mount-camera.js';
import { REPAIR_CHECKS, REPAIR_FAULTS } from '../content/repairs.js';
import { Sim } from '../engine/index.js';
import { choices, photoBox } from '../games/kit.js';
import { $, focusOn, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';
import { lessonLink } from '../progress/lessons.js';
import { answerRepair } from '../progress/repairs.js';
import { saveProgress } from '../progress/store.js';

/* done(how): 'first' named and repaired with the first photo, 'later' repaired in the end, 'left' not repaired. Returns a function that stops it. */
export function repairStep(host, repair, done) {
  const settings = () => Sim.make({ scene: repair.s, subj: 'main', ...repair.cam });
  let named = false;
  let camera = null;
  let stopped = false;
  const finish = how => {
    if (camera) {
      camera.kill();
      camera = null;
    }
    answerRepair(repair, how === 'first');
    saveProgress();
    done(how);
  };
  const title = `<h2>Repair this photo</h2><p>${repair.d}</p>`;

  function name() {
    host.append(fromHtml(`<div>${title}</div>`));
    const c = settings();
    const { r } = Sim.look(c, true);
    const box = photoBox(host);
    const says = $('.msg', box);
    drawInto($('canvas', box), c)
      .then(() => (says.textContent = ''))
      .catch(e => {
        console.error(e);
        if (!stopped) {
          cannotDraw();
        }
      });
    host.append(
      fromHtml(`<p class="val rep">${[r.fT, r.fN, 'ISO ' + r.fS, c.f + ' mm'].map(t => `<span>${t}</span>`).join('')}</p>`),
      fromHtml('<h3>What went wrong?</h3>')
    );
    const answers = Object.values(REPAIR_FAULTS).map(f => f.n);
    choices(
      host,
      answers,
      REPAIR_FAULTS[repair.f].n,
      ok => {
        named = ok;
        const why = fromHtml(
          `<div><div class="why ${ok ? '' : 'n'}" role="status"><b>${ok ? 'Right' : 'Not this time'}</b>${repair.w}</div><button class="btn" type="button">Take it again</button></div>`
        );
        $('button', why).onclick = again;
        host.append(why);
        $('button', why).focus({ preventScroll: true });
        $('button', why).scrollIntoView({ block: 'nearest' });
      },
      'What went wrong?'
    );
  }

  function again() {
    let photos = 0;
    host.textContent = '';
    host.append(fromHtml(`<div>${title}</div>`));
    const place = fromHtml('<div></div>');
    const foot = fromHtml(
      '<div class="rep-foot"><div role="status"></div><div class="row"><button class="btn q" type="button">Show a hint</button><button class="btn q" type="button">Finish without it</button></div></div>'
    );
    host.append(place, foot);
    const [hint, leave] = foot.querySelectorAll('button');
    const status = $('[role=status]', foot);
    let helped = false;
    hint.onclick = () => {
      helped = true;
      hint.hidden = true;
      status.innerHTML = `<p>${repair.h}${lessonLink(repair.after)}</p>`;
      leave.focus({ preventScroll: true });
    };
    leave.onclick = () => finish('left');
    camera = mountCamera(place, {
      scene: repair.s,
      groups: true,
      cam: settings(),
      blind: () => true, // live marks would say when to stop turning
      goal: {
        text: 'These settings spoiled the photo. Change what caused it and take the photo again.',
        checks: REPAIR_CHECKS,
        met: 'Repaired.',
        fail: () => 'Not yet. Look at the goals without a mark.'
      },
      onShot(x, ok) {
        photos++;
        if (!ok || $('.why', foot)) {
          return;
        }
        playSound('yes');
        const how = named && !helped && photos === 1 ? 'first' : 'later';
        foot.textContent = '';
        foot.append(
          fromHtml(`<div class="why" role="status"><b>Remember</b>${repair.h}</div>`),
          fromHtml('<button class="btn" type="button">Finish</button>')
        );
        $('button', foot).onclick = () => finish(how);
      }
    });
    focusOn($('h2', host));
    if (host.getBoundingClientRect().top < 60) {
      host.scrollIntoView({ block: 'start' }); // the button to come here stood far below
    }
  }

  /* Without WebGL there is no photo, and that says nothing about the person. So nothing is remembered. */
  function cannotDraw() {
    host.textContent = '';
    host.append(
      fromHtml(
        '<div><h2>The photo to repair could not be drawn</h2><p>Your answers are saved. This part needs WebGL 2 and the pictures of the scene. Check your connection, or try a current browser.</p><button class="btn" type="button">Finish</button></div>'
      )
    );
    $('button', host).onclick = () => done('');
  }
  name();
  return () => {
    stopped = true;
    if (camera) {
      camera.kill();
    }
  };
}
