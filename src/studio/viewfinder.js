/* What the Studio and the final job do around the large camera: the picture stays on the screen, the words under it are seen, and two buttons stand in the picture. */

import { $, fromHtml } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { isQuiet, leaveBackground, playBackground, setQuiet } from '../sound/background.js';
import { ICONS } from '../ui/icons.js';
import { cleanups } from '../ui/section.js';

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
export function stayWhenTurned(vf) {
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
/* On a phone the picture stays at the top and the words scroll away under it. Whoever has just taken a photo wants to read them. */
export const showNote = (el, full) => {
  const v = $('.vf', el).getBoundingClientRect();
  const n = $('.note', el).getBoundingClientRect();
  if (n.top > (n.left < v.right - 1 ? v.bottom : v.top) - 2) {
    return;
  }
  if (full) {
    el.closest('.stu').scrollTo({ top: 0 });
  } else {
    scrollToCamera();
  }
};
/* The buttons for the whole screen, and for the sound of the place with its music. K: what mountCamera() gives. Both end with the page. */
export function screenButtons(K) {
  const vf = $('.vf', K.el);
  const fsb = fromHtml('<button class="fsb" type="button"></button>');
  const root = document.documentElement;
  const isFull = () => root.classList.contains('shoot');
  const paintF = () => {
    fsb.innerHTML = isFull() ? ICONS.small : ICONS.full;
    fsb.setAttribute('aria-label', isFull() ? 'Leave the full screen' : 'Use the whole screen');
    fsb.title = fsb.getAttribute('aria-label');
  };
  /* A setting that changes brings the camera back from the photo. The size of the screen must not, or a burst would be gone before one photo is chosen. */
  const newSize = () => K.frozen || K.upd();
  const leaveFull = () => {
    if (!isFull()) {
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
  fsb.onclick = () => (isFull() ? leaveFull() : enter());
  paintF();
  vf.append(fsb);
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
  const onKey = e => {
    if (e.key === 'Escape' && isFull() && !document.fullscreenElement && !$('dialog[open]')) {
      leaveFull();
    }
  };
  const onFs = () => {
    if (!document.fullscreenElement && isFull()) {
      leaveFull();
    }
  };
  document.addEventListener('keydown', onKey);
  document.addEventListener('fullscreenchange', onFs);
  cleanups.push(leaveFull, leaveBackground, () => {
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', onFs);
  });
  return { leaveFull, isFull };
}
