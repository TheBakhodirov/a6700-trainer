/* The a6700, drawn from every side, with parts you can tap. */

import { THUMBS } from '#assets';
import { BODY_PARTS } from '../content/body.js';
import { $, $$, fromHtml } from '../lib/dom.js';

const hotspot = (k, inner) =>
  `<g class="hot" data-k="${k}" tabindex="0" role="button" aria-label="${BODY_PARTS[k][0]}${k === 'mode' ? ': ' + (inner.match(/>([^<>]+)<\/text>/g) || []).map(x => x.slice(1, -7)).join(' ') : ''}">${inner}</g>`;
const hotPad = (x, y, w, hh) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="none" pointer-events="all"/>`; // a larger tap target than the drawing
const ringPad = (k, x, y, a, b) =>
  `<g class="hot" data-k="${k}"><circle cx="${x}" cy="${y}" r="${(a + b) / 2}" fill="none" stroke-width="${b - a}" pointer-events="stroke"/></g>`; // the same for a thin ring, from radius a to b
const knurls = (x, y, w, hh, id) => {
  let s = '';
  for (let i = 0; i < w; i += 7) {
    s += `<rect x="${x + i}" y="${y}" width="3" height="${hh}" fill="#0008"/>`;
  }
  return s;
}; // knurled edge
const knurlsAcross = (x, y, w, hh) => {
  let s = '';
  for (let i = 0; i < hh; i += 7) {
    s += `<rect x="${x}" y="${y + i}" width="${w}" height="3" fill="#0008"/>`;
  }
  return s;
};
const BODY_DEFS = `<defs><linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#434343"/><stop offset=".12" stop-color="#2f2f2f"/><stop offset="1" stop-color="#1f1f1f"/></linearGradient><linearGradient id="gp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2b2b"/><stop offset=".55" stop-color="#3c3c3c"/><stop offset="1" stop-color="#1b1b1b"/></linearGradient><linearGradient id="sc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17343a"/><stop offset="1" stop-color="#151515"/></linearGradient><radialGradient id="gl" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#5a7f8c"/><stop offset=".45" stop-color="#1c3138"/><stop offset="1" stop-color="#080808"/></radialGradient></defs>`;
const BUTTON_GREY = '#616161';
const LABEL_STYLE = 'font-family="inherit" font-weight="700" fill="#eeeeee" text-anchor="middle" pointer-events="none"';
export const BODY_ART = {
  back: `<path d="M40 150q0-28 28-28h764q34 0 34 34v320q0 40-38 40H74q-34 0-34-34z" fill="url(#bd)" stroke="#0d0d0d" stroke-width="3"/><path d="M612 176h222q22 0 22 24v286q0 22-22 22H612z" fill="#252525"/><path d="M700 186q86-8 140 20v104q-60-24-116 6-24 12-24-14z" fill="#353535" stroke="#171717" stroke-width="2"/>
    ${hotspot('shoe', hotPad(312, 78, 148, 50) + '<path class="f" d="M318 92h136v32H318z" fill="#858585"/><path d="M332 100h108v10H332z" fill="#2c2c2c"/>')}
    ${hotspot('mode', `<path class="f" d="M556 60q0-10 10-10h96q10 0 10 10v48H556z" fill="#545454"/>${knurls(558, 62, 110, 44)}<text x="614" y="42" ${LABEL_STYLE.replace('#eeeeee', 'currentColor')} font-size="19">P A S M</text>`)}${hotspot('still', `${hotPad(548, 108, 132, 34)}<path class="f" d="M548 110h132v24H548z" fill="#737373"/>${knurls(550, 112, 126, 20)}`)}
    ${hotspot('rdial', `<path class="f" d="M704 72q0-10 10-10h108q10 0 10 10v48H704z" fill="#545454"/>${knurls(706, 74, 122, 42)}`)}
    ${hotspot('evf', '<rect class="f" x="66" y="58" width="180" height="122" rx="28" fill="#1a1a1a"/><rect x="96" y="84" width="112" height="70" rx="10" fill="url(#gl)"/>')}${hotspot('sensor', hotPad(203, 94, 45, 58) + '<rect class="f" x="216" y="102" width="16" height="38" rx="6" fill="#5d4a55"/>')}${hotspot('dio', hotPad(249, 128, 46, 48) + '<circle class="f" cx="270" cy="152" r="19" fill="#616161"/><path d="M258 152h24M270 140v24" stroke="#1f1f1f" stroke-width="3"/>')}
    ${hotspot('menu', hotPad(436, 130, 88, 50) + `<rect class="f" x="442" y="140" width="76" height="30" rx="15" fill="${BUTTON_GREY}"/><text x="480" y="161" ${LABEL_STYLE} font-size="17">MENU</text>`)}
    ${hotspot('lcd', '<rect class="f" x="64" y="190" width="530" height="312" rx="12" fill="#0c0c0c"/><rect x="80" y="204" width="498" height="284" rx="4" fill="url(#sc)"/>')}<image id="lcdpic" x="80" y="204" width="498" height="284" preserveAspectRatio="xMidYMid slice" pointer-events="none"/><rect x="80" y="452" width="498" height="36" fill="#000b" pointer-events="none"/><text x="329" y="477" ${LABEL_STYLE} font-size="21">1/250   F2.0   ±0.0   ISO 200</text>
    ${hotspot('afon', `<circle class="f" cx="644" cy="214" r="24" fill="${BUTTON_GREY}"/><text x="644" y="254" ${LABEL_STYLE} font-size="15">AF-ON</text>`)}${hotspot('fn', `<circle class="f" cx="644" cy="290" r="21" fill="${BUTTON_GREY}"/><text x="644" y="296" ${LABEL_STYLE} font-size="16">Fn</text>`)}${hotspot('c1', `<circle class="f" cx="776" cy="248" r="19" fill="${BUTTON_GREY}"/><text x="776" y="254" ${LABEL_STYLE} font-size="15">C1</text>`)}
    <circle cx="716" cy="388" r="72" fill="#131313"/>${hotspot('wup', '<path class="f" d="M673 345a61 61 0 0 1 86 0l-24 24a27 27 0 0 0-38 0z" fill="#616161"/>')}${hotspot('wright', '<path class="f" d="M759 345a61 61 0 0 1 0 86l-24-24a27 27 0 0 0 0-38z" fill="#535353"/>')}${hotspot('wdown', '<path class="f" d="M759 431a61 61 0 0 1-86 0l24-24a27 27 0 0 0 38 0z" fill="#616161"/>')}${hotspot('wleft', '<path class="f" d="M673 431a61 61 0 0 1 0-86l24 24a27 27 0 0 0 0 38z" fill="#535353"/>')}${hotspot('wmid', '<circle class="f" cx="716" cy="388" r="23" fill="#787878"/>')}
    <text x="716" y="348" ${LABEL_STYLE} font-size="14">DISP</text><text x="758" y="393" ${LABEL_STYLE} font-size="14">ISO</text><text x="716" y="439" ${LABEL_STYLE} font-size="17">±</text><path d="M664 382h12v10h-12zM668 378h12v10" fill="none" stroke="#eeeeee" stroke-width="2" pointer-events="none"/>
    ${hotspot('play', `<circle class="f" cx="648" cy="480" r="20" fill="${BUTTON_GREY}"/><path d="M642 471v18l14-9z" fill="#eeeeee"/>`)}${hotspot('c3', `<circle class="f" cx="784" cy="480" r="20" fill="${BUTTON_GREY}"/><text x="784" y="486" ${LABEL_STYLE} font-size="15">C3</text>`)}`,
  top: `<path d="M330 184V58q0-16 16-16h170q16 0 16 16v126z" fill="#272727" stroke="#0d0d0d" stroke-width="3"/>${knurls(334, 78, 192, 34)}${knurls(334, 134, 192, 22)}<path d="M60 184h590q12 0 16-14l12-60q6-26 34-26h110q36 0 36 36v196q0 28-28 28H80q-30 0-30-30v-100q0-30 10-30z" fill="url(#bd)" stroke="#0d0d0d" stroke-width="3"/><path d="M70 344h170v26q0 14-14 14H84q-14 0-14-14z" fill="#1a1a1a"/><circle cx="352" cy="204" r="5" fill="#0c0c0c"/><circle cx="512" cy="204" r="5" fill="#0c0c0c"/>
    <g transform="translate(-20 0)">${hotspot('shoe', '<path class="f" d="M372 226h118v96H372z" fill="#858585"/><path d="M388 240h86v82h-86z" fill="#313131"/>')}</g>${hotspot('fdial', `${hotPad(706, 50, 132, 38)}<path class="f" d="M722 66h100q8 0 8 8v16H714V74q0-8 8-8z" fill="#737373"/>${knurls(717, 68, 110, 20)}`)}
    ${hotspot('power', '<circle class="f" cx="772" cy="142" r="46" fill="#525252"/><path d="M806 176l20 18 8-10-18-18z" fill="#737373"/><text x="832" y="150" font-size="13" font-weight="700" fill="#eeeeee" pointer-events="none">ON</text>')}${hotspot('shutter', '<circle class="f" cx="772" cy="142" r="29" fill="#b0b0b0"/><circle cx="764" cy="134" r="10" fill="#fff5"/>')}${ringPad('power', 772, 142, 24, 54)}
    ${hotspot('c2', `${hotPad(668, 190, 52, 44)}<ellipse class="f" cx="694" cy="212" rx="22" ry="17" fill="${BUTTON_GREY}"/><text x="694" y="218" ${LABEL_STYLE} font-size="15">C2</text>`)}${hotspot('movie', hotPad(740, 197, 48, 42) + '<ellipse class="f" cx="764" cy="218" rx="22" ry="16" fill="#616161"/><circle cx="764" cy="218" r="7" fill="#dd3527"/>')}
    ${hotspot('still', '<circle class="f" cx="610" cy="272" r="66" fill="#737373"/>')}${hotspot(
      'mode',
      `<circle class="f" cx="610" cy="272" r="52" fill="#3f3f3f"/>${['AUTO', 'P', 'A', 'S', 'M', '1', '2', '3']
        .map((t, i) => {
          const a = ((i - 2) * 45 * Math.PI) / 180 - Math.PI / 2;
          return `<text x="${610 + Math.cos(a) * 36}" y="${277 + Math.sin(a) * 36}" ${LABEL_STYLE} font-size="${i ? 17 : 12}">${t}</text>`;
        })
        .join(' ')}`
    )}${ringPad('still', 610, 272, 46, 80)}${hotspot('rdial', '<circle class="f" cx="786" cy="288" r="44" fill="#545454"/><circle cx="786" cy="288" r="36" fill="none" stroke="#1f1f1f" stroke-width="9" stroke-dasharray="3 5"/>')}`,
  front: `<path d="M44 170q0-46 46-50l100-4q30 0 46 14h560q50 0 50 48v300q0 44-46 44H90q-46 0-46-44z" fill="url(#bd)" stroke="#0d0d0d" stroke-width="3"/>${hotspot('grip', '<path class="f" d="M44 190q0-26 28-26h110q50 0 56 44l12 260q2 54-50 54H92q-48 0-48-46z" fill="url(#gp)"/>')}<text x="705" y="172" ${LABEL_STYLE} font-size="22" letter-spacing="1">α6700</text>
    ${hotspot('power', '<path class="f" d="M92 116q0-22 60-22t60 22v14H92z" fill="#525252"/>')}${hotspot('shutter', '<path class="f" d="M116 96q0-20 36-20t36 20q-36 12-72 0z" fill="#b0b0b0"/>')}${hotspot('fdial', `<path class="f" d="M98 146h112q8 0 8 14t-8 14H98q-8 0-8-14t8-14z" fill="#737373"/>${knurls(94, 148, 118, 24)}`)}${hotspot('lamp', hotPad(242, 142, 56, 52) + '<circle class="f" cx="270" cy="168" r="14" fill="#d3d3d3"/>')}
    ${hotspot('mics', '<g class="f" fill="#939393"><circle cx="372" cy="146" r="8"/><circle cx="652" cy="146" r="8"/></g>')}${hotspot('release', hotPad(256, 388, 64, 98) + '<path class="f" d="M286 428a34 34 0 1 1 34 50z" fill="#939393"/>')}
    ${hotspot('lens', `<circle class="f" cx="512" cy="330" r="200" fill="#2a2a2a"/><circle cx="512" cy="330" r="186" fill="none" stroke="#0f0f0f" stroke-width="14" stroke-dasharray="4 6"/><circle cx="512" cy="330" r="158" fill="#181818" stroke="#424242" stroke-width="3"/><circle cx="512" cy="330" r="118" fill="url(#gl)"/><circle cx="512" cy="330" r="62" fill="#07070788"/><ellipse cx="470" cy="280" rx="36" ry="22" fill="#d5f0f51f" transform="rotate(-35 470 280)"/>`)}`,
  /* The left side with its doors open. Sources say which sockets share a flap and that the card sits between the flaps, not where each socket is behind its flap. */
  left: `<path d="M268 122H168q-40 0-46 44l-20 270q-2 66 54 66h112z" fill="#181818" stroke="#0d0d0d" stroke-width="3"/><path d="M134 126q0-22 44-22t44 22z" fill="#525252"/>${hotspot('shutter', '<path class="f" d="M154 106q0-16 25-16t25 16q-25 8-50 0z" fill="#b0b0b0"/>')}
    ${hotspot('mode', `<path class="f" d="M330 66q0-10 10-10h96q10 0 10 10v42H330z" fill="#3f3f3f"/>${knurls(333, 68, 110, 40)}<path d="M322 108h132v16H322z" fill="#616161"/>`)}${hotspot('shoe', '<path class="f" d="M348 104h92v20h-92z" fill="#858585"/><path d="M356 109h84v7h-84z" fill="#2c2c2c"/>')}
    ${hotspot('evf', '<path class="f" d="M470 122q6-54 44-60h48v62z" fill="#2b2b2b"/><path class="f" d="M548 58h38q30 0 30 30v62q0 30-30 30h-38z" fill="#1a1a1a"/>')}
    ${hotspot('lcd', '<path class="f" d="M566 188h22q10 0 10 10v294q0 10-10 10h-22z" fill="#0c0c0c"/>')}<path d="M246 156q0-34 34-34h262q26 0 26 26v328q0 26-26 26H280q-34 0-34-34z" fill="url(#bd)" stroke="#0d0d0d" stroke-width="3"/><path d="M262 176h306v294q0 20-20 20H282q-20 0-20-20z" fill="#252525"/>
    ${hotspot('strap', hotPad(272, 128, 60, 50) + '<path class="f" fill-rule="evenodd" d="M300 142l24 33h-48zm0 12l-11 15h22z" fill="#b0b0b0"/><circle class="f" cx="300" cy="146" r="9" fill="#939393"/>')}
    ${hotspot('lens', `<path class="f" d="M232 142h22v340h-22z" fill="#939393"/><path class="f" d="M92 152q0-10 10-10h130v340H102q-10 0-10-10z" fill="#2a2a2a"/><path d="M80 168q0-12 12-12v312q-12 0-12-12z" fill="#0f0f0f"/>${knurlsAcross(112, 152, 42, 322)}${knurlsAcross(180, 152, 26, 322)}`)}
    <g fill="#0f0f0f" stroke="#525252" stroke-width="3"><rect x="282" y="190" width="272" height="86" rx="12"/><rect x="282" y="288" width="272" height="86" rx="12"/><rect x="282" y="386" width="272" height="86" rx="12"/></g>
    ${hotspot('mic', `${hotPad(284, 192, 134, 82)}<circle class="f" cx="376" cy="233" r="25" fill="#939393"/><circle cx="376" cy="233" r="12" fill="#070707"/><g fill="none" stroke="#eeeeee" stroke-width="3" stroke-linecap="round" pointer-events="none"><rect x="310" y="214" width="14" height="22" rx="7"/><path d="M304 228a13 13 0 0 0 26 0M317 241v9M310 250h14"/></g>`)}${hotspot('usb', `${hotPad(420, 192, 132, 82)}<rect class="f" x="444" y="208" width="80" height="32" rx="16" fill="#939393"/><rect x="450" y="214" width="68" height="20" rx="10" fill="#070707"/><rect x="460" y="221" width="48" height="6" rx="3" fill="#616161"/><text x="484" y="264" ${LABEL_STYLE} font-size="15">USB-C</text>`)}
    ${hotspot('card', `${hotPad(284, 290, 268, 82)}<rect class="f" x="324" y="308" width="188" height="28" rx="5" fill="#616161"/><rect x="331" y="314" width="174" height="16" rx="3" fill="#070707"/><path d="M337 318h154l8 5v4H337z" fill="#4f86b8"/><text x="418" y="360" ${LABEL_STYLE} font-size="15">SD CARD</text>`)}
    ${hotspot('phones', `${hotPad(284, 388, 134, 82)}<circle class="f" cx="376" cy="429" r="25" fill="#939393"/><circle cx="376" cy="429" r="12" fill="#070707"/><g fill="none" stroke="#eeeeee" stroke-width="3" stroke-linecap="round" pointer-events="none"><path d="M304 434v-6a13 13 0 0 1 26 0v6"/><path d="M304 432v9M330 432v9" stroke-width="7"/></g>`)}${hotspot('hdmi', `${hotPad(420, 388, 132, 82)}<path class="f" d="M450 402h68q4 0 4 4v14l-10 12h-56l-10-12v-14q0-4 4-4z" fill="#939393"/><path d="M455 408h58v10l-7 8h-44l-7-8z" fill="#070707"/><path d="M464 413h40v5h-40z" fill="#616161"/><text x="484" y="458" ${LABEL_STYLE} font-size="15">HDMI</text>`)}`,
  /* Underneath, front of the camera at the top of the picture. */
  bottom: `${hotspot('lens', `<path class="f" d="M370 184V58q0-16 16-16h186q16 0 16 16v126z" fill="#272727" stroke="#0d0d0d" stroke-width="3"/>${knurls(374, 78, 208, 34)}${knurls(374, 134, 208, 22)}`)}<path d="M678 340h170v44q0 14-14 14H692q-14 0-14-14z" fill="#1a1a1a"/>
    <path d="M858 184H268q-12 0-16-14l-12-60q-6-26-34-26H96q-36 0-36 36v196q0 28 28 28h750q30 0 30-30v-100q0-30-10-30z" fill="url(#bd)" stroke="#0d0d0d" stroke-width="3"/><path d="M322 346h534v14q0 12-14 12H336q-14 0-14-12z" fill="#0c0c0c"/>
    ${hotspot('batt', `<rect class="f" x="80" y="104" width="142" height="216" rx="14" fill="#545454"/><rect x="87" y="111" width="128" height="202" rx="9" fill="none" stroke="#1f1f1f" stroke-width="3"/><rect x="104" y="262" width="94" height="32" rx="8" fill="#1f1f1f"/><rect x="108" y="266" width="40" height="24" rx="5" fill="#b0b0b0"/><path d="M114 272v12M121 272v12M128 272v12M135 272v12" stroke="#525252" stroke-width="3"/><path d="M160 278h26m-9-8 9 8-9 8" fill="none" stroke="#eeeeee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g fill="none" stroke="#eeeeee" stroke-width="4"><rect x="120" y="164" width="62" height="34" rx="5"/><path d="M188 174v14" stroke-width="7"/></g><path d="M128 172h22v18h-22z" fill="#eeeeee"/>`)}
    ${hotspot('tripod', `${hotPad(425, 212, 108, 108)}<circle class="f" cx="479" cy="266" r="46" fill="#858585"/><circle cx="479" cy="266" r="25" fill="#090909"/><g fill="none" stroke="#737373" stroke-width="2.500"><circle cx="479" cy="266" r="21"/><circle cx="479" cy="266" r="16"/><circle cx="479" cy="266" r="11"/></g>`)}
    <g fill="#616161"><circle cx="290" cy="212" r="7"/><circle cx="832" cy="212" r="7"/><circle cx="290" cy="330" r="7"/><circle cx="832" cy="330" r="7"/></g><g fill="#4e4e4e"><rect x="600" y="236" width="196" height="5" rx="2"/><rect x="600" y="252" width="160" height="5" rx="2"/><rect x="600" y="268" width="182" height="5" rx="2"/><rect x="600" y="284" width="120" height="5" rx="2"/></g>`
};
export const BODY_VIEWS = {
  // [name, crop, drawing, note]
  back: ['Back', '30 20 846 510', 'back'],
  side: ['Thumb area', '596 26 280 494', 'back'],
  top: ['Top', '44 30 824 376', 'top'],
  tops: ['Finger area', '536 52 332 296', 'top'],
  front: ['Front', '30 60 826 484', 'front'],
  left: [
    'Left side',
    '66 44 562 472',
    'left',
    'The doors are drawn open. You see which sockets share a flap, not their exact place behind it.'
  ],
  bottom: ['Bottom', '44 30 836 380', 'bottom', 'Seen from below, with the lens at the top. The drawing is simplified.'],
  eye: ['Viewfinder area', '184 72 346 112', 'back'],
  thumb: ['Upper thumb area', '596 26 280 296', 'back'],
  wheel: ['Control wheel area', '600 300 240 216', 'back'],
  grip: ['Front, grip side', '60 128 330 366', 'front'] // closer crops for the game on small screens
};
export const TOUR_VIEWS = ['back', 'side', 'top', 'tops', 'front', 'left', 'bottom'];
export function bodySvg(v) {
  return fromHtml(
    `<svg viewBox="${BODY_VIEWS[v][1]}" role="group" aria-label="Sony a6700, ${BODY_VIEWS[v][0]}">${BODY_DEFS}${BODY_ART[BODY_VIEWS[v][2]]}</svg>`
  );
}
export function bindBody(svg, on) {
  // on(key, element). A tap beside a small part still counts for the nearest one.
  const im = $('image', svg);
  const BIG = ['lcd', 'lens', 'grip'];
  if (im) {
    im.setAttribute('href', THUMBS.portrait);
  }
  svg.addEventListener('click', e => {
    let g = e.target.closest('.hot');
    if (!g || BIG.includes(g.dataset.k)) {
      let best = 22;
      for (const x of $$('.hot', svg)) {
        if (BIG.includes(x.dataset.k)) {
          continue;
        }
        const r = x.getBoundingClientRect();
        const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
        if (d < best) {
          best = d;
          g = x;
        }
      }
    }
    if (g) {
      on(g.dataset.k, g);
    }
  });
  svg.addEventListener('keydown', e => {
    const g = e.target.closest('.hot');
    if (g && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      on(g.dataset.k, g);
    }
  });
  return svg;
}
export const plainBody = side => {
  const v = bodySvg(side);
  v.style.cssText = 'pointer-events:none;width:100%;height:auto';
  v.removeAttribute('role');
  v.setAttribute('aria-hidden', 'true');
  $$('.hot', v).forEach(z => {
    z.removeAttribute('tabindex');
    z.removeAttribute('role');
  });
  return v;
};
