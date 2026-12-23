/* Reads the settings out of your own photos. The file never leaves the device, unless you ask Claude about it. */

import { Sim } from '../engine/index.js';
import { dayKey } from '../lib/dates.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { claudeAnswers, inClaude } from '../lib/platform.js';
import { PRACTICE_TABS } from './practice.js';
import { gainXp } from '../progress/points.js';
import { countUp, progress } from '../progress/store.js';
import { section, subnav } from '../ui/section.js';

export function readExif(buf) {
  // works for JPEG and HEIC: finds the TIFF block after "Exif"
  const u = new Uint8Array(buf);
  const v = new DataView(buf);
  const n = Math.min(u.length - 16, 4e6);
  let o = -1;
  for (let i = 0; i < n; i++) {
    if (
      u[i] === 69 &&
      u[i + 1] === 120 &&
      u[i + 2] === 105 &&
      u[i + 3] === 102 &&
      u[i + 4] === 0 &&
      u[i + 5] === 0 &&
      ((u[i + 6] === 73 && u[i + 7] === 73) || (u[i + 6] === 77 && u[i + 7] === 77))
    ) {
      o = i + 6;
      break;
    }
  }
  if (o < 0) {
    return null;
  }
  const le = u[o] === 73;
  const g2 = p => v.getUint16(p, le);
  const g4 = p => v.getUint32(p, le);
  const out = {};
  const one = (e, deep) => {
    const tag = g2(e);
    const ty = g2(e + 2);
    const ct = g4(e + 4);
    const sz = ({ 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 }[ty] || 1) * ct;
    const q = sz > 4 ? o + g4(e + 8) : e + 8;
    if (tag === 0x8769) {
      if (deep < 3) {
        ifd(o + g4(e + 8), deep + 1);
      }
      return;
    }
    if (!ct || q + sz > u.length) {
      return;
    }
    out[tag] =
      ty === 3
        ? g2(q)
        : ty === 4
          ? g4(q)
          : ty === 5
            ? g4(q) / g4(q + 4)
            : ty === 10
              ? v.getInt32(q, le) / v.getInt32(q + 4, le)
              : ty === 2
                ? String.fromCharCode(...u.subarray(q, q + Math.min(ct, 60)))
                    .replace(/\0.*$/s, '')
                    .trim()
                : null;
  };
  const ifd = (p, deep) => {
    if (p < o || p + 2 > u.length) {
      return;
    }
    const c = Math.min(g2(p), 200);
    for (let i = 0; i < c; i++) {
      const e = p + 2 + i * 12;
      if (e + 12 > u.length) {
        return;
      }
      try {
        one(e, deep);
      } catch (x) {}
    }
  };
  try {
    ifd(o + g4(o + 4), 0);
  } catch (e) {
    return null;
  }
  const num = (t, lo, hi) => (typeof out[t] === 'number' && out[t] >= lo && out[t] <= hi ? out[t] : undefined);
  const str = t => (typeof out[t] === 'string' && out[t] ? out[t] : undefined); // anything outside a believable range counts as missing
  return {
    make: str(0x10f),
    model: str(0x110),
    t: num(0x829a, 1e-6, 86400),
    n: num(0x829d, 0.5, 128),
    iso: num(0x8827, 1, 4e6),
    f: num(0x920a, 0.5, 5000),
    f35: num(0xa405, 1, 5000),
    ec: num(0x9204, -20, 20)
  };
}
export function photoReaderPage() {
  const s = section(
    'pg',
    `<h1>Photo reader</h1><p>Open a photo you took. The trainer shows its settings, checks the light and translates it to the a6700. The photo stays on your device${inClaude ? ' unless you ask Claude about it' : ''}.</p><p><label class="btn">Choose a photo<input type="file" accept="image/*" class="fi"></label></p>${subnav('Practice pages', PRACTICE_TABS, 'reader')}`
  );
  const out = section(
    '',
    '<p class="soft">Tip: some apps strip the settings when you share or save a photo. The original from your gallery works best.</p>'
  );
  $('.fi', s).onchange = async ev => {
    const f = ev.target.files[0];
    if (!f) {
      return;
    }
    out.innerHTML = '<p>Reading…</p>';
    const E = readExif(await f.arrayBuffer()) || {};
    const url = URL.createObjectURL(f);
    let im;
    try {
      im = await Sim.image(url);
      if (!im.naturalWidth) {
        throw 0;
      }
    } catch (e) {
      out.innerHTML =
        '<h2>This browser cannot open that file</h2><p>It may be a HEIC photo. Take a screenshot of it, or export it as JPEG, and try again.</p>';
      return;
    }
    const W = 1200;
    const H = Math.round((W * im.naturalHeight) / im.naturalWidth);
    const e = fromHtml(
      '<div class="two"><div><div class="stage" style="touch-action:auto;aspect-ratio:auto"><canvas style="height:auto"></canvas></div><div class="row" style="margin-top:12px"><button class="chip" type="button" aria-pressed="false">Thirds</button><button class="chip" type="button" aria-pressed="false">Lost detail</button></div></div><div class="inf"></div></div>'
    );
    const cv = $('canvas', e);
    const x = cv.getContext('2d', { willReadFrequently: true });
    cv.width = W;
    cv.height = H;
    let gr = false;
    let cl = false;
    out.textContent = '';
    out.append(e);
    const base = () => x.drawImage(im, 0, 0, W, H);
    base();
    const d = x.getImageData(0, 0, W, H).data;
    const Hh = new Float32Array(64);
    let hi = 0;
    let lo = 0;
    let sum = 0;
    const N = d.length / 4;
    for (let i = 0; i < d.length; i += 4) {
      const y = d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
      Hh[y >> 2]++;
      sum += y;
      if (y > 252) {
        hi++;
      }
      if (y < 3) {
        lo++;
      }
    }
    hi /= N;
    lo /= N;
    const me = sum / N;
    const pa = () => {
      base();
      if (cl) {
        const q = x.getImageData(0, 0, W, H);
        for (let i = 0; i < d.length; i += 4) {
          const y = d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
          if (y > 252) {
            q.data[i] = 255;
            q.data[i + 1] = 40;
            q.data[i + 2] = 30;
          } else if (y < 3) {
            q.data[i] = 40;
            q.data[i + 1] = 110;
            q.data[i + 2] = 255;
          }
        }
        x.putImageData(q, 0, 0);
      }
      if (gr) {
        x.strokeStyle = '#ffffffcc';
        x.lineWidth = 2;
        for (const t of [1 / 3, 2 / 3]) {
          x.beginPath();
          x.moveTo(t * W, 0);
          x.lineTo(t * W, H);
          x.moveTo(0, t * H);
          x.lineTo(W, t * H);
          x.stroke();
        }
      }
    };
    const [bg, bc] = $$('.chip', e);
    bg.onclick = () => {
      gr = !gr;
      bg.setAttribute('aria-pressed', gr);
      pa();
    };
    bc.onclick = () => {
      cl = !cl;
      bc.setAttribute('aria-pressed', cl);
      pa();
    };
    const tx = E.t ? (E.t >= 0.4 ? E.t.toFixed(1) + ' s' : '1/' + Math.round(1 / E.t) + ' s') : null;
    const rows = [];
    const tips = [];
    if (E.model) {
      rows.push(['Camera', E.model]);
    }
    if (tx) {
      rows.push(['Shutter', tx]);
    }
    if (E.n) {
      rows.push(['Aperture', 'f/' + (+E.n).toFixed(1).replace('.0', '')]);
    }
    if (E.iso) {
      rows.push(['ISO', E.iso]);
    }
    if (E.f35) {
      rows.push(['Field of view', E.f35 + ' mm equivalent']);
    }
    const m = Math.max(...Hh.slice(1, 63), 1);
    tips.push(
      hi > 0.03 ? `${(hi * 100).toFixed(0)}% of the frame is pure white. Lower the exposure if that area matters.` : 'Highlights are safe.'
    );
    if (lo > 0.08) {
      tips.push(`${(lo * 100).toFixed(0)}% is pure black. Fine for mood, a loss if you wanted detail there.`);
    }
    tips.push(
      me < 62
        ? 'Overall it is a dark photo. Right for night, otherwise try raising exposure.'
        : me > 185
          ? 'Overall it is a very bright photo.'
          : 'Overall brightness is balanced.'
    );
    if (E.t > 1 / 50) {
      tips.push('The shutter was slow, so anything moving is probably smeared.');
    } else if (E.t && E.t < 1 / 480) {
      tips.push('Fast enough to freeze running people.');
    }
    if (E.iso > 1500) {
      tips.push('High ISO: zoom into the shadows to see noise reduction at work.');
    }
    let a = '';
    if (E.f35) {
      a += `<li>Use about <b>${Math.round(E.f35 / 1.5)} mm</b> to frame the same view.</li>`;
      if (E.n && E.f && E.f35 / E.f > 1.6) {
        a += `<li>For the same background blur, <b>f/${((E.n * E.f35) / E.f / 1.5).toFixed(0)}</b> is enough. At f/2 you would have far more.</li>`;
      }
    }
    if (E.t && E.n && E.iso) {
      a += `<li>Same light at f/4 and the same shutter: <b>ISO ${Math.max(100, Math.round((E.iso * 16) / (E.n * E.n) / 50) * 50)}</b>.</li>`;
    }
    const I = $('.inf', e);
    I.innerHTML = `<h2>${rows.length ? 'Its settings' : 'No settings in this file'}</h2>${rows.length ? '<dl></dl>' : '<p>The app that saved it removed them. The light check below still works.</p>'}<h3 style="margin-top:22px">Light check</h3><svg viewBox="0 0 256 80" role="img" aria-label="Histogram" style="background:#101010;width:100%">${[...Hh].map((v, i) => `<rect x="${i * 4}" y="${80 - Math.min(76, (v / m) * 74)}" width="3.500" height="${Math.min(76, (v / m) * 74)}" fill="#e8e8e8"/>`).join('')}</svg><ul style="padding-left:1.1em;margin-top:12px">${tips.map(t => `<li>${t}</li>`).join('')}</ul>${a ? `<h3>On the a6700</h3><ul style="padding-left:1.1em">${a}</ul>` : ''}<div class="cl"></div>`;
    const dl = $('dl', I);
    if (dl) {
      rows.forEach(r => {
        const q = fromHtml('<div><dt></dt><dd></dd></div>');
        $('dt', q).textContent = r[0];
        $('dd', q).textContent = r[1];
        dl.append(q);
      });
    }
    if (!progress.cnt.rd || progress.cnt.rd < 200) {
      countUp('rd');
      if (!(progress.chk.rd && progress.chk.rd.d === dayKey())) {
        progress.chk.rd = { d: dayKey(), v: 1, t: Date.now() };
        gainXp(5, 'photo read');
      }
    }
    claudeAnswers.then(ask => {
      if (!ask || !ask.im || !I.isConnected) {
        return;
      }
      const C = $('.cl', I);
      C.innerHTML =
        '<h3>Ask Claude for feedback</h3><p class="sm soft">Sends a small copy of this photo to Claude and uses your Claude plan.</p><button class="btn s" type="button">Critique my photo</button><p class="an" style="white-space:pre-wrap;margin-top:12px" aria-live="polite"></p>';
      const B = $('button', C);
      const A = $('.an', C);
      B.onclick = async () => {
        B.disabled = true;
        A.textContent = 'Looking at your photo…';
        const c = document.createElement('canvas');
        const k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight));
        c.width = im.naturalWidth * k;
        c.height = im.naturalHeight * k;
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        try {
          const bl = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
          const r = await ask.fn(
            `You are a kind, specific photography teacher. The student is a beginner who uses a phone and will soon buy a Sony a6700. Settings: ${rows.map(r => r.join(' ')).join(', ') || 'unknown'}. In plain text without markdown, under 170 words: 1) one thing that works and why, 2) the one change that would help most, 3) how to shoot this scene on the a6700 with exact settings, 4) a tiny exercise to try next. Do not identify people.`,
            { images: [bl], onText: t => (A.textContent = t.text) }
          );
          A.textContent = r.text;
        } catch (z) {
          A.textContent =
            z && z.code === 'rate_limited'
              ? 'Claude is busy or your limit is reached. Try again later.'
              : 'Claude could not answer this time.';
          if (z && z.code === 'not_granted') {
            C.textContent = '';
          }
        }
        B.disabled = false;
      };
    });
    URL.revokeObjectURL(url);
  };
}
