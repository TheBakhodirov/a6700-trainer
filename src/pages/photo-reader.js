/* Shows the settings and the light of your own photos. The file never leaves the device, unless you ask Claude about it. */

import { Sim } from '../engine/index.js';
import { dayKey } from '../lib/dates.js';
import { $, $$, fromHtml } from '../lib/dom.js';
import { claudeAnswers, inClaude } from '../lib/platform.js';
import { measureLight } from '../photos/light.js';
import { apertureText, readExif, shutterText } from '../photos/settings.js';
import { PRACTICE_TABS } from './practice.js';
import { gainXp } from '../progress/points.js';
import { countUp, progress } from '../progress/store.js';
import { section, subnav } from '../ui/section.js';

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
    const { bins: Hh, white: hi, black: lo, mean: me } = measureLight(d);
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
    const tx = E.t ? shutterText(E.t).replace(/ s$/, '') + ' s' : null;
    const rows = [];
    const tips = [];
    if (E.model) {
      rows.push(['Camera', E.model]);
    }
    if (tx) {
      rows.push(['Shutter', tx]);
    }
    if (E.n) {
      rows.push(['Aperture', apertureText(E.n)]);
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
