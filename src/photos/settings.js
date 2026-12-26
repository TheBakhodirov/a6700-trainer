/* What a photo file says about how it was taken: the settings that a camera writes into it. Nothing here leaves the device. */

export function readExif(buf) {
  // works for JPEG, HEIF and RAW: finds the TIFF block after "Exif"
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
  if (u.length > 8 && ((u[0] === 73 && u[1] === 73 && u[2] === 42) || (u[0] === 77 && u[1] === 77 && u[3] === 42))) {
    o = 0; // a RAW file (.ARW) is such a block from its first byte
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
    if (tag === 0xa432 && ty === 5 && ct === 4) {
      out[tag] = [0, 8, 16, 24].map(i => g4(q + i) / g4(q + i + 4));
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
  const lens = out[0xa432] || []; // shortest and longest length, widest opening at each
  const iso = out[0x8827] === 65535 ? 0x8832 : 0x8827; // the old field ends at 65535, higher values stand in a newer one
  return {
    make: str(0x10f),
    model: str(0x110),
    t: num(0x829a, 1e-6, 86400),
    n: num(0x829d, 0.5, 128),
    iso: num(iso, 1, 4e6),
    f: num(0x920a, 0.5, 5000),
    f35: num(0xa405, 1, 5000),
    ec: num(0x9204, -20, 20),
    mode: num(0x8822, 1, 8), // 1 M, 2 P, 3 A, 4 S
    at: str(0x9003),
    lens: lens.length && lens.every(x => x > 0 && x < 5000) ? lens : undefined
  };
}

export const shutterText = t => (t >= 0.4 ? +t.toFixed(1) + ' s' : '1/' + Math.round(1 / t));
export const apertureText = n => 'f/' + +n.toFixed(1);
/* The length on an a6700 that shows the same view. A full-frame camera needs a longer one for it. */
export const lengthOf = e => (e.f35 ? e.f35 / 1.5 : e.f);
/* A phone: its small sensor gives another meaning to the aperture and the ISO. Micro Four Thirds, with a factor of 2, still counts as a camera. */
export const isSmallSensor = e => !!(e.f35 && e.f && e.f35 / e.f > 2.4);
export function settingsText(e) {
  return [e.n && apertureText(e.n), e.t && shutterText(e.t), e.iso && 'ISO ' + e.iso, e.f && Math.round(e.f) + ' mm']
    .filter(Boolean)
    .join(', ');
}
