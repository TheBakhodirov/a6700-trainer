/* The two-stage shutter button. */

import { THUMBS } from '#assets';
import { clampTo, goalList } from './kit.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { playSound } from '../lib/sound.js';

export function halfpressExercise(w, c, ok) {
  const e = fromHtml(
    `<div class="cam wx"><div class="vf"><img src="${THUMBS.portrait}" alt="Viewfinder: a portrait of Ella" style="width:100%;height:100%;object-fit:cover;filter:blur(7px);transition:filter .25s"><div class="osd"><div class="af" style="left:57%;top:35%;border-color:#fff"></div><div class="b"><span class="st">Finger off the button</span></div><div class="blk"></div></div></div><div class="wxhp"><div class="wx"><div class="gb"></div><p class="say" role="status"></p></div><div class="bx"></div></div><label class="row" style="gap:9px;flex-wrap:nowrap"><input type="checkbox" style="width:24px;height:24px;flex:none">Use separate buttons, if holding is hard for you</label></div>`
  );
  const im = $('img', e);
  const af = $('.af', e);
  const st = $('.st', e);
  const say = $('.say', e);
  const bx = $('.bx', e);
  const blk = $('.blk', e);
  const g = goalList('Three sharp photos', ['1st', '2nd', '3rd']);
  $('.gb', e).append(g.el);
  const b = fromHtml(
    '<button type="button" class="wxhpb" aria-label="Shutter button. Hold Space for a half press. Press Enter while you hold it for the full press."><b style="top:14px" data-z="0">Rest</b><b style="top:66px" data-z="1">Half press</b><b style="top:142px" data-z="2">Full press</b><i class="cap"></i></button>'
  );
  const cap = $('.cap', b);
  const three = fromHtml(
    '<div class="wxhp3"><button class="btn s" type="button">Half press</button><button class="btn s" type="button">Full press</button><button class="btn q s" type="button">Let go</button></div>'
  );
  let s = 'rest';
  let n = 0;
  let t1;
  let t2;
  let t3;
  let y0 = null;
  const tell = (a, z) => {
    st.textContent = a;
    say.textContent = z;
  };
  const at = (y, z) => {
    cap.style.top = y + 'px';
    $$('b', b).forEach((x, i) => x.classList.toggle('on', i === z));
    b.dataset.s = s;
  };
  const down = () => {
    if (s !== 'rest') {
      return;
    }
    clearTimeout(t2);
    s = 'half';
    im.style.filter = 'blur(4px)';
    af.style.borderColor = '#fff';
    at(52, 1);
    tell('Focusing…', 'Half press. Stay here and wait for the green box.');
    t1 = setTimeout(
      () => {
        s = 'lock';
        im.style.filter = 'none';
        af.style.borderColor = '#58e08a';
        at(52, 1);
        playSound('af');
        tell('Focused', 'Two beeps and a green box: focus is locked. Now press further, without letting go.');
      },
      420 + Math.random() * 420
    );
  };
  const full = () => {
    if (s === 'rest') {
      down();
    }
    if (s !== 'half' && s !== 'lock') {
      return;
    }
    const good = s === 'lock';
    clearTimeout(t1);
    s = 'shot';
    at(123, 2);
    playSound('shut');
    blk.classList.add('on');
    t3 = setTimeout(() => blk.classList.remove('on'), 90);
    if (!good) {
      im.style.filter = 'blur(6px)';
      return tell('Blurred photo', 'Too fast. You pushed straight through before the camera had focused. Rest at the half press first.');
    }
    n++;
    g.set([n > 0, n > 1, n > 2]);
    if (n === 3) {
      playSound('yes');
      ok();
    }
    tell(
      'Sharp photo',
      n < 3
        ? 'Sharp. Let go, then do it again.'
        : n === 3
          ? 'Three sharp photos. That is the rhythm: rest, wait, press on.'
          : 'Sharp again. Keep going if you like.'
    );
  };
  const up = () => {
    if (s === 'rest') {
      return;
    }
    if (s !== 'shot') {
      clearTimeout(t1);
      tell('Cancelled', 'You let go before the full press, so there is no photo. That is allowed. It is how you change your mind.');
    }
    s = 'rest';
    at(9, 0);
    af.style.borderColor = '#fff';
    clearTimeout(t2);
    t2 = setTimeout(() => {
      im.style.filter = 'blur(7px)';
      st.textContent = 'Finger off the button';
    }, 1100);
  };
  b.addEventListener('pointerdown', q => {
    if (q.button) {
      return;
    }
    y0 = q.clientY;
    b.setPointerCapture(q.pointerId);
    down();
  });
  b.addEventListener('pointermove', q => {
    if (y0 == null || s === 'rest' || s === 'shot') {
      return;
    }
    const d = q.clientY - y0;
    if (d > 54) {
      full();
    } else {
      cap.style.top = clampTo(52 + d, 44, 104) + 'px';
    }
  });
  for (const k of ['pointerup', 'pointercancel']) {
    b.addEventListener(k, () => {
      y0 = null;
      up();
    });
  }
  b.addEventListener('contextmenu', q => q.preventDefault());
  const held = new Set();
  b.addEventListener('keydown', q => {
    if (q.key !== ' ' && q.key !== 'Enter') {
      return;
    }
    q.preventDefault();
    if (q.repeat) {
      return;
    }
    held.add(q.key);
    q.key === ' ' ? down() : full();
  });
  b.addEventListener('keyup', q => {
    if (q.key !== ' ' && q.key !== 'Enter') {
      return;
    }
    q.preventDefault();
    held.delete(q.key);
    if (!held.size || q.key === ' ') {
      up();
    }
  });
  b.addEventListener('blur', () => {
    held.clear();
    if (y0 == null) {
      up();
    }
  });
  const [x, y, z] = $$('button', three);
  x.onclick = down;
  y.onclick = () => {
    full();
    clearTimeout(t2);
    t2 = setTimeout(up, 900);
  };
  z.onclick = up;
  $('input', e).onchange = q => {
    up();
    bx.replaceChildren(q.target.checked ? three : b);
    say.textContent = q.target.checked
      ? 'Press Half press, wait for the green box, then press Full press.'
      : 'Press and hold the big button.';
  };
  bx.append(b);
  at(9, 0);
  say.textContent = 'Press and hold the big button. With a keyboard, hold Space, then press Enter as well.';
  w.append(e);
  return () => {
    clearTimeout(t1);
    clearTimeout(t2);
    clearTimeout(t3);
  };
}
