/* The Studio: shoot, photo of the day, briefs, album. */

import { mountCamera } from '../camera/mount-camera.js';
import { BRIEFS } from '../content/briefs.js';
import { hoursOf, inStudio } from '../content/scenes.js';
import { Sim } from '../engine/index.js';
import { dayKey } from '../lib/dates.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { playSound } from '../lib/sound.js';
import { toast } from '../lib/toast.js';
import { markDone } from '../progress/daily.js';
import { gainXp } from '../progress/points.js';
import { countUp, progress, saveProgress } from '../progress/store.js';
import { ROLL_MAX, addPhoto, keepsakes, photoRoll, redevelop } from './album.js';
import { liveStep } from './living-scenes.js';
import { forgetSettings, giveBack, lend, newCamera, noteChanges, yourSettings } from './own-settings.js';
import { dailyDone, dailyPhoto } from './photo-of-the-day.js';
import { viewPhoto } from './photo-viewer.js';
import { notYet, reviewWords } from './review-words.js';
import { chipButtons } from '../ui/controls.js';
import { hearScene, isQuiet, leaveBackground, playBackground, setQuiet } from '../sound/background.js';
import { ICONS, stars } from '../ui/icons.js';
import { thumbnail } from '../ui/pictures.js';
import { cleanups, section, setAddress } from '../ui/section.js';

/* On an upright phone the top bar waits just above the screen, so the photo and the shutter button fit together. Pull down and it is there. */
export const scrollToCamera = fast => {
  const t = $('#top');
  scrollTo({
    top: innerWidth <= 900 && innerHeight > 540 && $('.stu') ? t.offsetHeight : 0,
    behavior: fast || reducedMotion ? 'auto' : 'smooth'
  });
};
/* Whoever turns the phone finds the picture where it was, at the top. The browser holds on to some other thing on the page, and with every turn the picture would be further away.
   Only the last scrolling before the turn tells whether the picture was there. A browser bar that comes and goes changes the height alone, that is no turn. */
function stayWhenTurned(vf) {
  let [w, h] = [innerWidth, innerHeight];
  let whole = true;
  const scrolled = () => {
    if (innerWidth === w) {
      const v = vf.getBoundingClientRect();
      whole = v.top > -9 && v.bottom < innerHeight + 9;
    }
  };
  const resized = () => {
    const turned = innerWidth !== w && innerWidth > innerHeight !== w > h;
    [w, h] = [innerWidth, innerHeight];
    if (turned && whole) {
      scrollToCamera(1);
      requestAnimationFrame(() => scrollToCamera(1)); // some browsers scroll after they have told about the new size
    }
  };
  addEventListener('scroll', scrolled, { passive: true });
  addEventListener('resize', resized);
  return () => {
    removeEventListener('scroll', scrolled);
    removeEventListener('resize', resized);
  };
}
export let freeShooting = 0; // 1: open for free shooting with the chosen real lens, not with the photo of the day
export function setFreeShooting(value) {
  return (freeShooting = value);
}
export function studioPage(bid) {
  let b = BRIEFS.find(x => x.id === bid) || null;
  let A = null;
  let first = !progress.cnt.shot;
  const P0 = dailyPhoto();
  const sec = section('stu cs', '');
  const RMV = reducedMotion;
  const open = () => BRIEFS.filter(x => !progress.brief[x.id] && x !== b);
  let hinted = 0; // how much of the hint was asked for: 1 what to think about, 2 the settings
  /* Without help: no hints, and the goals are judged only on the photo. */
  const alone = () => !!(progress.set.alone && (b || A));
  const goal = () => (b ? { title: b.t, text: b.d, checks: b.k } : A ? { title: A.t, text: `${A.d} ${A.lim}`, checks: A.k } : null);
  const live = liveStep();
  const step = (c, t) => {
    const r = live(c, t);
    hearScene(c);
    return r;
  };
  if (!b && P0 && !first && !freeShooting) {
    A = P0;
  }
  const mine = Sim.realLenses[progress.set.lens];
  const place =
    (mine && Object.keys(Sim.scenes).find(k => inStudio(Sim.scenes[k]) && !Sim.scenes[k].macro && Sim.fitsScene(mine.id, k))) || 'portrait';
  freeShooting = 0;
  const own = yourSettings();
  const K = mountCamera(sec, {
    scene: b ? b.s : A ? A.s : mine && !Sim.fitsScene(mine.id, 'portrait') ? place : 'portrait',
    groups: true,
    studio: true,
    review: false,
    calm: RMV,
    liveW: 640,
    step,
    dials: ['A', 'T', 'S', 'EC', 'WB'],
    cam: b ? b.cam : A ? A.cam : own,
    onChange: x => noteChanges(x.c),
    goal: goal(),
    blind: alone,
    onBuild: () => lastPic(),
    onHour: () => playBackground(K.cam.scene),
    onShot(x, ok, sh) {
      shot(x, ok, sh);
    }
  });
  lend(K.cam);
  cleanups.push(() => {
    if (!b && !A) {
      giveBack(K.cam);
    }
    setTimeout(() => $('.stu') || forgetSettings());
  });
  const el = K.el;
  const note = $('.note', el);
  const hd = $('.hd', el);
  const vf = $('.vf', el);
  cleanups.push(K.kill, () => leaveFull(), stayWhenTurned(vf));
  K.el.closest('.band').style.padding = 0;
  K.el.style.maxWidth = 'none';
  // full screen
  const fsb = fromHtml('<button class="fsb" type="button"></button>');
  const root = document.documentElement;
  const isF = () => root.classList.contains('shoot');
  const paintF = () => {
    fsb.innerHTML = isF() ? ICONS.small : ICONS.full;
    fsb.setAttribute('aria-label', isF() ? 'Leave the full screen' : 'Use the whole screen');
    fsb.title = fsb.getAttribute('aria-label');
  };
  /* A setting that changes brings the camera back from the photo. The size of the screen must not, or a burst would be gone before one photo is chosen. */
  const newSize = () => K.frozen || K.upd();
  const leaveFull = () => {
    if (!isF()) {
      return;
    }
    root.classList.remove('shoot');
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    paintF();
    newSize();
  };
  const enter = () => {
    root.classList.add('shoot');
    try {
      const r = root.requestFullscreen && root.requestFullscreen(); // the whole page, or the short messages would stay behind
      if (r) {
        r.catch(() => {});
      }
    } catch (e) {}
    paintF();
    newSize();
  };
  fsb.onclick = () => (isF() ? leaveFull() : enter());
  paintF();
  vf.append(fsb);
  // the sound of the place, and its music
  const snb = fromHtml('<button class="snb" type="button"></button>');
  const paintS = () => {
    const quiet = isQuiet();
    snb.innerHTML = quiet ? ICONS.silent : ICONS.sound;
    snb.setAttribute('aria-label', quiet ? 'Turn on music and sounds of the place' : 'Turn off music and sounds of the place');
    snb.title = snb.getAttribute('aria-label');
  };
  snb.onclick = () => {
    setQuiet(!isQuiet());
    paintS();
    playBackground(K.cam.scene);
  };
  paintS();
  fsb.before(snb);
  cleanups.push(leaveBackground);
  const onKey = e => {
    if (e.key === 'Escape' && isF() && !document.fullscreenElement && !$('dialog[open]')) {
      leaveFull();
    }
  };
  const onFs = () => {
    if (!document.fullscreenElement && isF()) {
      leaveFull();
    }
  };
  document.addEventListener('keydown', onKey);
  document.addEventListener('fullscreenchange', onFs);
  cleanups.push(() => {
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', onFs);
  });
  // words under the picture
  const say = (a, t, more) => {
    note.innerHTML = `${a ? `<p class="wk1"><span class="g1">${a}</span></p>` : ''}${t ? `<p>${t}</p>` : ''}`;
    el.classList.toggle('told', !!a);
    if (more) {
      note.append(more);
    }
  };
  /* A hint comes in two steps: what to think about, then the settings. So people work out as much as they can themselves. */
  const hintButton = () =>
    hinted < 2 ? `<button class="hint" type="button">${hinted ? 'Show the settings' : 'Show a hint'}</button>` : '';
  const hintText = () => (hinted ? [b.i, b.h][hinted - 1] + ' ' : '') + hintButton();
  note.addEventListener('click', e => {
    if (!e.target.closest('.hint')) {
      return;
    }
    hinted++;
    const lacks = $('.lacks', note);
    say('', (lacks ? lacks.outerHTML + ' ' : '') + hintText());
    el.classList.add('says');
    // the button that was pressed is gone, and the keyboard must not lose its place
    const more = $('.hint', note);
    note.tabIndex = -1;
    (more || note).focus({ preventScroll: true });
  });
  /* On a phone the picture stays at the top and the words scroll away under it. Whoever has just taken a photo wants to read them. */
  const showNote = () => {
    const v = vf.getBoundingClientRect();
    const n = note.getBoundingClientRect();
    if (n.top > (n.left < v.right - 1 ? v.bottom : v.top) - 2) {
      return;
    }
    if (isF()) {
      el.closest('.stu').scrollTo({ top: 0 });
    } else {
      scrollToCamera();
    }
  };
  /* On a phone the task stands here, where the comment on the photo will follow; beside a large picture it has its own place. */
  const intro = () => {
    const g = goal();
    el.classList.remove('says');
    if (g) {
      say(
        '',
        alone()
          ? 'Without help: your goals are checked on the photo you take.'
          : b
            ? `Try it your way first. ${hintButton()}`
            : dailyDone()
              ? 'You took today’s photo already. Take it again, or choose any scene below and just shoot.'
              : 'Everything the camera decides for you now, you may take over with the P, A, S and M buttons.'
      );
      $('p', note).classList.add('wide');
      note.prepend(fromHtml(`<p class="slim"><b>${b ? b.t : A.t}.</b> ${g.text}${b && !alone() ? ' ' + hintButton() : ''}</p>`));
      return;
    }
    if (first) {
      say('', 'Press the round button to take a photo. Then turn one dial and press again.');
    } else if (Sim.isCloseUp(Sim.scenes[K.cam.scene])) {
      say('', 'The Distance dial takes you nearer, as far as the lens can focus. Under Lens, compare it with the kit zoom.');
    } else if (Sim.scenes[K.cam.scene].rig) {
      say('', 'Under Light, move the lamp around the table and watch the shadows.');
    } else if (hoursOf(K.cam.scene).length) {
      say('', 'Under Light, choose the time of day. The place stays, the photo changes.');
    } else if (K.cam.scene === 'lookout') {
      say('', 'An owl sits on one of these posts. Zoom in until you find it.');
    } else {
      say('', 'Just shoot. Tap the picture to focus, spread two fingers to zoom, pull to move the frame.');
    }
  };
  const aloneButton = () => {
    const old = $('.al', el);
    if (old) {
      old.remove();
    }
    if (!b && !A) {
      return;
    }
    const button = fromHtml(`<button class="chip al" type="button" aria-pressed="${alone()}">Without help</button>`);
    button.onclick = () => {
      progress.set.alone = progress.set.alone ? 0 : 1;
      saveProgress();
      button.setAttribute('aria-pressed', alone());
      $$('.goal li', el).forEach(l => l.classList.remove('y'));
      K.upd();
      intro();
      toast(alone() ? 'Your goals are checked after the photo, and hints are off' : 'Hints are back, and the goals follow the dials');
    };
    note.after(button);
  };
  const head = () => {
    hd.innerHTML = `<h1>${b ? b.t : A ? A.t : 'Studio'}</h1>${b || A ? `<p class="hd2 sm" style="margin:4px 0 0;color:var(--soft)">${b ? 'Studio brief' : 'Photo of the day'}</p>` : ''}`;
    const G0 = $('.goalbox', el);
    if ((b || A) && !$('.fr', G0)) {
      G0.append(fromHtml('<p class="frp"><button class="btn q s fr" type="button">Shoot freely</button></p>'));
      $('.fr', G0).onclick = () => {
        leave({});
        scrollToCamera(1);
        $('.shut', el).focus({ preventScroll: true });
      };
    }
    aloneButton();
    if (!b && !A) {
      $('.goalbox', el).innerHTML = P0 ? `<p><button class="btn q s dy" type="button">Photo of the day: ${P0.t}</button></p>` : '';
    }
    const d = $('.dy', el);
    if (d) {
      d.onclick = () => {
        giveBack(K.cam);
        b = null;
        A = P0;
        setAddress('studio');
        K.goal(goal());
        K.set(Object.assign({ scene: A.s, bias: null }, newCamera({ scene: A.s }), A.cam));
        lend(K.cam);
        refresh();
      };
    }
  };
  const lastPic = () => {
    const l = $('.last', el);
    if (!l) {
      return;
    }
    l.textContent = '';
    if (photoRoll[0]) {
      const im = new Image();
      im.alt = '';
      im.src = photoRoll[0].i;
      l.append(im);
    }
    l.onclick = () => photoRoll[0] && look(photoRoll[0], l);
  };
  const look = (p, back, list) => {
    K.cancelBack();
    leaveFull();
    viewPhoto(p, {
      list: list || photoRoll,
      back,
      use: q => {
        giveBack(K.cam);
        leave(
          Object.assign(Sim.make(q.c), {
            // make: an older photo knows nothing of metering and drive modes, and must not take those that the camera has now
            ec: Sim.clamp(q.c.ec, -9, 9),
            pose: 0,
            mx: 0,
            my: 0,
            ms: 1,
            lt: 0,
            ct: 0,
            asks: null,
            read: null,
            track: null,
            locked: null,
            joined: false
          })
        );
        scrollToCamera();
        toast('Same scene, same settings. Now change one thing.');
      },
      done: () => {
        album();
        lastPic();
      }
    });
  };
  function shot(x, ok, sh) {
    const p = addPhoto(sh);
    const was = first;
    first = false;
    let more;
    const [g, t] = reviewWords(x, sh);
    el.classList.add('says');
    fly(p);
    if (b) {
      if (ok) {
        const old = progress.brief[b.id] || 0;
        const n = Math.max(1, sh.stars);
        const nx = open()[0];
        progress.brief[b.id] = Math.max(old, n);
        const own = alone() && !hinted;
        if (own) {
          progress.chk['alone-' + b.id] = { v: 1, t: Date.now() };
        }
        markDone('bd');
        gainXp(old ? 4 : 20, old ? 'brief again' : 'brief finished');
        K.cancelBack();
        more = fromHtml(
          `<p class="row" style="margin-top:8px">${stars(n)}${nx ? `<a class="btn s" href="#brief-${nx.id}">Next brief: ${nx.t}</a>` : ''}</p>`
        );
        say(`Brief met${own ? ' without help' : ''}. ${g}`, '', more);
        briefs();
      } else {
        say('', `<span class="lacks">${notYet(b, Sim.look(sh.cfg, true))}</span>${alone() ? '' : ' ' + hintText()}`);
        gainXp(1, '', 1);
      }
    } else if (A && ok) {
      const old = dailyDone();
      if (!old) {
        progress.chk.photo = { d: dayKey(), v: 1, t: Date.now() };
        countUp('daily');
        markDone('bd');
        playSound('win');
      }
      gainXp(old ? 2 : 15, old ? '' : 'photo of the day', old);
      say(old ? g : 'That is today’s photo. ' + g, old ? t : 'It is in your album. A new one comes tomorrow.');
    } else {
      gainXp(sh.stars === 3 ? 2 : 1, '', 1);
      say(g, t);
      if (was) {
        note.append(fromHtml('<p class="sm" style="color:var(--soft)">Tap the small picture to see it again. The album is below.</p>'));
      }
    }
    album();
    lastPic();
    showNote();
  }
  function fly(p) {
    // the photo shrinks into the small picture next to the shutter button
    if (reducedMotion) {
      return;
    }
    const l = $('.last', el);
    if (!l) {
      return;
    }
    setTimeout(() => {
      const a = vf.getBoundingClientRect();
      const z = l.getBoundingClientRect();
      if (!l.isConnected || !z.width || a.bottom < 0) {
        return;
      }
      const im = fromHtml('<img class="fly" alt="">');
      im.src = p.i;
      im.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.width / 1.5}px`;
      document.body.append(im);
      const an = im.animate(
        [
          { transform: 'none', opacity: 0.95 },
          { transform: `translate(${z.left - a.left}px,${z.top - a.top}px) scale(${z.width / a.width})`, opacity: 0.9 }
        ],
        { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)' }
      );
      an.onfinish = an.oncancel = () => im.remove();
      setTimeout(() => im.remove(), 600);
    }, 420);
  }
  const leave = p => {
    b = null;
    A = null;
    K.goal(null);
    K.set(Object.assign({ bias: null, subj: null }, p));
    if (p.scene) {
      lend(K.cam);
    }
    refresh();
    setAddress('studio');
  }; // the address must change too, or the same brief could not be opened again
  const strip = () => {
    const s = $('.scs', el);
    s.innerHTML = Object.entries(Sim.scenes)
      .filter(([k, v]) => inStudio(v) && (!v.day || v.day === k)) // one place, however many hours it has
      .map(
        ([k, v]) =>
          `<button type="button" class="sc" data-s="${k}" aria-pressed="${K.cam.scene === k || hoursOf(k).some(([id]) => id === K.cam.scene)}">${thumbnail(k).replace(/alt="[^"]*"/, 'alt=""')}${v.name}</button>`
      )
      .join('');
    $$('.sc', s).forEach(
      x =>
        (x.onclick = () => {
          const k = x.dataset.s;
          const o = giveBack(K.cam);
          leave(Object.assign({ scene: k }, o, { lens: progress.set.lens || Sim.scenes[k].lens || o.lens })); // a close-up scene brings its own lens
          $(`.sc[data-s="${k}"]`, s).focus({ preventScroll: true });
          const v = vf.getBoundingClientRect();
          const sb = $('.shut', el).getBoundingClientRect();
          const d = $('.vals', el).getBoundingClientRect(); // only a phone has it, and there it scrolls away under or beside the picture
          const low = innerWidth <= 900 && innerHeight > 540 ? $('#nav').getBoundingClientRect().top : innerHeight;
          if (v.top < 0 || v.bottom > innerHeight || sb.bottom > low || (d.height && d.top < (d.left < v.right ? v.bottom : v.top))) {
            scrollToCamera();
          }
        })
    );
    // ten scenes are wider than most screens, so the current one comes into view by itself
    const on = $('.sc[aria-pressed=true]', s);
    if (on) {
      const a = s.getBoundingClientRect();
      const z = on.getBoundingClientRect();
      if (z.left < a.left || z.right > a.right) {
        s.scrollLeft += z.left + z.width / 2 - (a.left + a.width / 2);
      }
    }
  };
  const refresh = () => {
    playBackground(K.cam.scene);
    head();
    intro();
    strip();
    lastPic();
  };
  refresh();
  // album
  const al = section(
    'alb',
    '<h2>Your album</h2><div class="tabs af" role="group" aria-label="Show" style="margin-bottom:18px"></div><div class="x"></div>'
  );
  let show = 'All';
  chipButtons($('.af', al), ['All', 'Favourites', 'First and best'], t => {
    show = t;
    album();
  });
  function album() {
    const X = $('.x', al);
    X.textContent = '';
    const none = t => X.append(fromHtml(`<p style="color:var(--soft)">${t}</p>`));
    if (show === 'First and best') {
      const G0 = fromHtml('<div class="pairs"></div>');
      for (const k in Sim.scenes) {
        const f = keepsakes.first[k];
        const q = keepsakes.best[k];
        if (!f || !q || f.id === q.id) {
          continue;
        }
        const e = fromHtml(
          `<div><h3>${Sim.scenes[k].name}</h3><div><button type="button"><img alt="">Your first</button><button type="button"><img alt="">Your best so far</button></div></div>`
        );
        const [u, v] = $$('button', e);
        $('img', u).src = f.i;
        $('img', v).src = q.i;
        u.onclick = () => look(f, u, [f, q]);
        v.onclick = () => look(q, v, [f, q]);
        G0.append(e);
      }
      if (G0.children.length) {
        X.append(G0);
      } else {
        none('Take a few photos of the same scene. Your first and your best one will stand here side by side.');
      }
      return;
    }
    const L = show === 'All' ? photoRoll : photoRoll.filter(x => x.f);
    if (!L.length) {
      none(
        show === 'All'
          ? 'No photos yet. Press the round button above and the first one lands here.'
          : 'No favourites yet. Open a photo and choose “Add to favourites”. The album keeps those longest.'
      );
      return;
    }
    const R = fromHtml('<div class="roll"></div>');
    L.forEach(p => {
      const e = fromHtml(
        `<button type="button"><img alt=""><span></span>${p.f ? ICONS.heart.replace('<svg', '<svg class="hv"') : ''}</button>`
      );
      $('img', e).src = p.i;
      $('span', e).textContent = p.e;
      $('img', e).alt = `${Sim.scenes[p.c.scene].name}${p.f ? ', favourite' : ''}`;
      e.onclick = () => look(p, e, L);
      R.append(e);
    });
    X.append(R);
    if (show === 'All') {
      X.append(
        fromHtml(
          `<p class="sm" style="color:var(--soft);margin-top:18px">The album holds your last ${ROLL_MAX} photos. Favourites stay longest.</p>`
        )
      );
    }
  }
  album();
  redevelop().then(y => {
    if (y && al.isConnected) {
      album();
      lastPic();
    }
  });
  // briefs
  const bs = section('', '<h2>Briefs</h2><p class="soft bn"></p><div class="x"></div>');
  const metAlone = x => !!(progress.brief[x.id] && progress.chk['alone-' + x.id]);
  function briefs() {
    const n = BRIEFS.filter(x => progress.brief[x.id]).length;
    const own = BRIEFS.filter(metAlone).length;
    $('.bn', bs).textContent =
      `Someone wants a photo, and it has to be right. ${n} of ${BRIEFS.length} delivered${own ? `, ${own} without help` : ''}.`;
    $('.x', bs).innerHTML =
      `<div class="rows briefs">${BRIEFS.map(x => `<a class="pc" href="#brief-${x.id}"${x === b ? ' aria-current="true"' : ''}>${thumbnail(x.s).replace(/alt="[^"]*"/, 'alt=""')}<span><b>${x.t}</b><small>${x.d}</small></span><span class="e">${progress.brief[x.id] ? stars(progress.brief[x.id]) : ''}${metAlone(x) ? '<small>Without help</small>' : ''}</span></a>`).join('')}</div>`;
  }
  briefs();
  return b ? b.t : 'Studio';
}
