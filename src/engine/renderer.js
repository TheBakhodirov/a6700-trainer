/* Loads a scene and draws a photo of it with WebGL 2. */

import { loadSceneData } from '#assets';
import { SCENES } from '../content/scenes.js';
import { blursOf } from './blur.js';
import { photosOf } from './drive.js';
import { resolveExposure, sceneLift } from './exposure.js';
import { cropOf, mainSubject, moves, tileFor } from './framing.js';
import { keepLightMap, lightCells } from './light-map.js';
import { lampMix } from './lamp.js';
import { closeLoss } from './lenses.js';
import { loadedScenes } from './loaded.js';
import { clamp } from './scales.js';
import { DEPTH_SHADER, FINISH_SHADER, JOIN_SHADER, LAYER_SHADER, RAYS_SHADER, VERTEX_SHADER } from './shaders.js';
import { smoothed, waterIn } from './water.js';
import { loadImage } from '../lib/load-image.js';

export let gl;
let glCanvas;
let programs = {};
let framebuffers = {};
let halfFloat = true;
export let noWebgl = false;
let wasReset = false;
const loadOrder = [];
function buildProgram(fs) {
  const mk = (t, s) => {
    const x = gl.createShader(t);
    gl.shaderSource(x, s);
    gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) {
      throw Error(gl.getShaderInfoLog(x));
    }
    return x;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw Error(gl.getProgramInfoLog(p));
  }
  const u = {};
  const c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < c; i++) {
    const a = gl.getActiveUniform(p, i);
    u[a.name] = gl.getUniformLocation(p, a.name);
  }
  return { p, u };
}
export function forgetContext() {
  gl = null;
  programs = {};
  framebuffers = {};
  loadOrder.length = 0;
  wasReset = true;
  for (const k in loadedScenes) {
    delete loadedScenes[k];
  }
}
/* true when the simulator can draw. After the graphics chip was reset it builds a new context; everything else is loaded again when needed. */
export function initWebgl() {
  if (gl && gl.isContextLost()) {
    forgetContext();
  }
  if (gl || noWebgl) {
    return !noWebgl;
  }
  const c = document.createElement('canvas');
  const g = c.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!g) {
    noWebgl = !wasReset;
    return false;
  } // after a reset the browser may need a moment, so that is not final
  glCanvas = c;
  gl = g;
  halfFloat = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  gl.getExtension('OES_texture_float_linear');
  c.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    if (c === glCanvas) {
      forgetContext();
    }
  });
  try {
    programs = {
      L: buildProgram(LAYER_SHADER),
      D: buildProgram(DEPTH_SHADER),
      F: buildProgram(FINISH_SHADER),
      R: buildProgram(RAYS_SHADER),
      J: buildProgram(JOIN_SHADER)
    };
  } catch (e) {
    if (g.isContextLost()) {
      forgetContext();
      return false;
    }
    console.error(e);
    noWebgl = true;
    return false;
  }
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return true;
}
function makeTexture(im, mip) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE7); // no layer uses this place, so a picture that is made while others are chosen pushes none of them out
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  if (mip) {
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function renderTarget(k, w, h, mip, small) {
  const f = framebuffers[k];
  if (f && f.w === w && f.h === h) {
    return f;
  }
  if (f) {
    gl.deleteTexture(f.t);
    gl.deleteFramebuffer(f.f);
  }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (halfFloat && !small) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const x = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, x);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return (framebuffers[k] = { t, f: x, w, h });
}
function dropTarget(k) {
  gl.deleteTexture(framebuffers[k].t);
  gl.deleteFramebuffer(framebuffers[k].f);
  delete framebuffers[k];
}
const bind = (u, t, l) => {
  gl.activeTexture(gl.TEXTURE0 + u);
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (l) {
    gl.uniform1i(l, u);
  }
};
const loadingScenes = {};
/* A lamp in 16 forms would fill the memory of a weak phone, so only the last few that were used are in the graphics chip. */
const LAMPS_KEPT = 5;
function lampTextureOf(L, n) {
  const at = L.lampTextures.findIndex(l => l.n === n);
  const l = at < 0 ? { n, t: makeTexture(L.lamps[n]) } : L.lampTextures.splice(at, 1)[0];
  L.lampTextures.push(l);
  if (L.lampTextures.length > LAMPS_KEPT) {
    gl.deleteTexture(L.lampTextures.shift().t);
  }
  return l.t;
}
/* Two scenes stay in the graphics chip, so going back is quick. The oldest leaves before a new one comes, or three of them would need room for a moment, and a weak phone does not have it. */
function makeRoom() {
  while (loadOrder.length > 1) {
    const o = loadOrder.shift();
    const G = loadedScenes[o];
    if (G) {
      G.layers.forEach(l =>
        l.p.flat().forEach(t => {
          gl.deleteTexture(t.c);
          gl.deleteTexture(t.d);
        })
      );
      if (G.mid) {
        gl.deleteTexture(G.mid);
        gl.deleteTexture(G.long);
      }
      if (G.tr) {
        gl.deleteTexture(G.tr.t);
      }
      G.lampTextures.forEach(l => gl.deleteTexture(l.t));
      delete loadedScenes[o];
    }
  }
}
export async function loadScene(id) {
  if (!initWebgl() && noWebgl) {
    throw Error('nogl');
  }
  if (loadedScenes[id]) {
    loadOrder.push(loadOrder.splice(loadOrder.indexOf(id), 1)[0]);
    return loadedScenes[id];
  }
  if (loadingScenes[id]) {
    return loadingScenes[id];
  }
  return (loadingScenes[id] = (async () => {
    const d = await loadSceneData(id);
    const ims = await Promise.all(
      pictureList(d)
        .concat(d.mid ? [d.mid, d.long] : [])
        .concat(d.lamps || [])
        .map(loadImage)
    );
    for (let n = 0; ; n++) {
      // a reset while loading spoils the textures, so then do it again
      const ready = initWebgl();
      if (ready) {
        makeRoom();
      }
      const L = ready && uploadScene(d, ims, SCENES[id].lamps === 0);
      if (L && !gl.isContextLost()) {
        loadedScenes[id] = L;
        keepLightMap(id, L.light);
        break;
      }
      if (noWebgl || n > 5) {
        throw Error('nogl');
      }
      await new Promise(k => setTimeout(k, 200 * (n + 1)));
    }
    loadOrder.push(id);
    return loadedScenes[id];
  })().finally(() => delete loadingScenes[id]));
}
const tilesOf = l => l.p || [l.t || [{ c: l.c, d: l.d }]];
const pictureList = d =>
  d.layers.flatMap(l =>
    tilesOf(l)
      .flat()
      .flatMap(t => [t.c, t.d])
  );
function uploadScene(d, ims, dark) {
  const L = { layers: [], light: [], lampTextures: [], gw: 270, gh: 180 };
  const g = document.createElement('canvas');
  g.width = L.gw;
  g.height = L.gh;
  const x = g.getContext('2d', { willReadFrequently: true });
  let n = 0;
  const rd = m => {
    x.clearRect(0, 0, L.gw, L.gh);
    x.drawImage(m, 0, 0, L.gw, L.gh);
    return x.getImageData(0, 0, L.gw, L.gh).data;
  };
  d.layers.forEach((l, i) => {
    let lo = 1;
    let hi = 0;
    const cells = [];
    const p = tilesOf(l).map(P => {
      const views = [];
      cells.push(views);
      return P.map(t => {
        const c = ims[n++];
        const z = ims[n++];
        const a = rd(c);
        const q = rd(z);
        const A = new Uint8Array(L.gw * L.gh);
        const Q = new Uint8Array(L.gw * L.gh);
        views.push({ k: t.k || [0.5, 0.5, 1], ...lightCells(a) });
        const l0 = t.lo || 0;
        const h0 = t.hi || 1;
        for (let j = 0; j < A.length; j++) {
          A[j] = a[j * 4 + 3];
          Q[j] = q[j * 4];
          if (i === 0 || A[j] > 120) {
            const v = l0 + (Q[j] / 255) * (h0 - l0);
            if (v < lo) {
              lo = v;
            }
            if (v > hi) {
              hi = v;
            }
          }
        }
        return {
          c: makeTexture(c, i > 0),
          d: makeTexture(z),
          a: A,
          q: Q,
          k: t.k || [0.5, 0.5, 1],
          lo: l0,
          hi: h0,
          whole: i > 0 && t.whole,
          free: i > 0 ? t.free : null,
          im: c
        };
      });
    });
    L.layers.push({ n: l.n, p, lo, hi });
    L.light.push({ n: l.n, p: cells });
  });
  if (d.mid) {
    L.mid = makeTexture(ims[n++]);
    L.long = makeTexture(ims[n++]);
  }
  if (d.lamps) {
    L.lamps = ims.slice(n);
    L.light[0].p[0][0].lamps = L.lamps.map(m => lightCells(rd(m)).v);
  }
  L.lights = d.lights || (d.lights = dark ? [] : lampTexture(L));
  L.layers.forEach(l => l.p.flat().forEach(t => delete t.im));
  return L;
}
/* Find the lamps in a scene: small, compact, very bright spots that nothing covers. {x, y, q, a: area as a part of the frame width squared, L: colour} */
function lampTexture(L) {
  const W = 810;
  const H = 540;
  const g = document.createElement('canvas');
  const out = [];
  g.width = W;
  g.height = H;
  const x = g.getContext('2d', { willReadFrequently: true });
  const dec = e => (Math.pow(2, (e / 255) * Math.log2(1 + 60 * 32)) - 1) / 60;
  const alpha = (l, u, v) => {
    const t = l.p[0][0];
    const a = (u - t.k[0]) * t.k[2] + 0.5;
    const b = (v - t.k[1]) * t.k[2] + 0.5;
    return a < 0 || a > 1 || b < 0 || b > 1 ? 0 : t.a[Math.min(L.gh - 1, (b * L.gh) | 0) * L.gw + Math.min(L.gw - 1, (a * L.gw) | 0)];
  };
  L.layers.forEach((l, i) => {
    const T = l.p[0][0];
    x.clearRect(0, 0, W, H);
    x.drawImage(T.im, 0, 0, W, H);
    const p = x.getImageData(0, 0, W, H).data;
    const on = new Uint8Array(W * H);
    for (let j = 0; j < on.length; j++) {
      const o = j * 4;
      if (p[o] > 222 && p[o + 1] > 200 && (!i || p[o + 3] > 200)) {
        on[j] = 1;
      }
    }
    for (let j = 0; j < on.length; j++) {
      if (on[j]) {
        const st = [j];
        const C = [0, 0, 0];
        on[j] = 0;
        let n = 0;
        let sx = 0;
        let sy = 0;
        let x0 = W;
        let x1 = 0;
        let y0 = H;
        let y1 = 0;
        while (st.length) {
          const k = st.pop();
          const X = k % W;
          const Y = (k / W) | 0;
          n++;
          sx += X;
          sy += Y;
          for (const t of [0, 1, 2]) {
            C[t] += dec(p[k * 4 + t]);
          }
          x0 = Math.min(x0, X);
          x1 = Math.max(x1, X);
          y0 = Math.min(y0, Y);
          y1 = Math.max(y1, Y);
          if (X && on[k - 1]) {
            on[k - 1] = 0;
            st.push(k - 1);
          }
          if (X < W - 1 && on[k + 1]) {
            on[k + 1] = 0;
            st.push(k + 1);
          }
          if (on[k - W]) {
            on[k - W] = 0;
            st.push(k - W);
          }
          if (on[k + W]) {
            on[k + W] = 0;
            st.push(k + W);
          }
        }
        const w = x1 - x0 + 1;
        const h = y1 - y0 + 1;
        if (n < 3 || n > 900 || w > h * 1.7 || h > w * 1.7 || n < w * h * 0.5) {
          continue;
        }
        const a = (sx / n + 0.5) / W;
        const b = (sy / n + 0.5) / H;
        const o = Math.min(L.gh - 1, (b * L.gh) | 0) * L.gw + Math.min(L.gw - 1, (a * L.gw) | 0);
        const u = T.k[0] + (a - 0.5) / T.k[2];
        const v = T.k[1] + (b - 0.5) / T.k[2];
        if (L.layers.some((m, t) => t > i && alpha(m, u, v) > 120)) {
          continue;
        }
        out.push({ x: u, y: v, q: T.lo + (T.q[o] / 255) * (T.hi - T.lo), a: n / (W * W * T.k[2] * T.k[2]), L: C.map(t => t / n) });
      }
    }
  });
  return out.sort((a, b) => b.a - a.a).slice(0, 40);
}
/* The star rays in this photo, one entry for each lamp: strongest at small apertures, for lamps that are in focus and hold still. */
export function lampRays(c, b) {
  const L = loadedScenes[c.scene];
  if (!L || !b.star || c.pan) {
    return [];
  }
  const k = cropOf(c);
  return L.lights
    .map(l => {
      const u = (l.x - k.cx) * k.z + 0.5;
      const v = (l.y - k.cy) * k.z + 0.5;
      const blur = Math.abs(l.q - b.fo.q) * b.k * 540;
      const src = Math.sqrt(l.a / 3.14) * k.z * 1080;
      const w = 0.066 * b.Nv;
      const wd = Math.hypot(w, blur, src * 0.1, 0.5);
      return { u, v, blur, L: l.L, wd, r0: src, k: (6 * 0.0041 * b.star * l.a * k.z * k.z * 1080 * 1080 * w) / wd };
    })
    .filter(l => l.u > 0 && l.u < 1 && l.v > 0 && l.v < 1);
}
// car lights for the night street: painted along the two lanes
/* The lamps of passing cars. The street is one lane wide and bends away to the right; tail lamps drive away from the camera, now and then a car comes the other way.
   ct: seconds of traffic before the shutter opened. A car needs about half a second to vanish into its own trail, so shorter exposures show an empty street. */
function drawTrails(L, sec, ct) {
  const key = sec.toFixed(4) + '|' + (sec < 0.3 ? 0 : ct.toFixed(2));
  if (L.tr && L.tr.key === key) {
    return L.tr;
  }
  const c = L.trc || (L.trc = document.createElement('canvas'));
  c.width = 1080;
  c.height = 720;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, 1080, 720);
  x.globalCompositeOperation = 'lighter';
  x.lineCap = 'round';
  const f = 24 / 23.3;
  const mid = y =>
    -0.65 -
    0.155 * (Math.min(y, 14) - 7.5) -
    0.112 * Math.max(0, Math.min(y, 27) - 14) +
    (y > 27 ? -0.1 * (y - 27) + 0.0095 * (y - 27) * (y - 27) : 0);
  const pr = (o, y, hz) => [(0.5 + ((mid(y) + o) / y) * f) * 1080, (0.473 + ((1.6 - hz) / y) * f * 1.5) * 720, (f / y) * 1080];
  const sp = 7;
  const far = 22; /* the parked cars hide the rest */
  const soft = clamp((sec - 0.28) / 0.5, 0, 1);
  const cars = [];
  for (let i = 0; i < 8; i++) {
    cars.push([1, 40 + ((ct * sp) % 48) - i * 48]);
    if (i < 4) {
      cars.push([-1, 96 - ((ct * sp) % 110) + i * 110]);
    }
  }
  if (soft) {
    for (const [dir, y0] of cars) {
      const a = Math.max(1.7, Math.min(y0, y0 + dir * sp * sec));
      const b = Math.min(far, Math.max(y0, y0 + dir * sp * sec));
      if (b <= a) {
        continue;
      }
      for (const e of [-0.6, 0.6]) {
        const o = e - 0.42 + dir * 0.12;
        const hz = dir > 0 ? 0.82 : 0.66;
        const n = clamp(Math.ceil((b - a) * 2.4), 1, 120);
        let p = pr(o, a, hz);
        for (let i = 1; i <= n; i++) {
          const q = pr(o, a * Math.pow(b / a, i / n), hz);
          const w = clamp(q[2] * 0.085, 1.1, 24);
          for (const [k, v] of [
            [3.4, 0.13],
            [1.5, 0.3],
            [0.5, 0.95]
          ]) {
            x.lineCap = k > 1 ? 'butt' : 'round';
            x.strokeStyle = dir > 0 ? `rgba(255,34,22,${v * soft})` : `rgba(255,236,205,${v * soft})`;
            x.lineWidth = w * k;
            x.beginPath();
            x.moveTo(p[0], p[1]);
            x.lineTo(q[0], q[1] + 0.01);
            x.stroke();
          }
          p = q;
        }
      }
    }
  }
  x.globalCompositeOperation = 'source-over';
  if (L.tr) {
    gl.deleteTexture(L.tr.t);
  }
  return (L.tr = { key, t: makeTexture(c) });
}
/* The focus magnifier shows the subject this many times larger. */
const LOUPE = 6;
const magnified = c => (c.subj && (SCENES[c.scene].subs || {})[c.subj]) || mainSubject(c);
/* draw the scene as the camera would record it, then copy it onto a 2D canvas */
/* Is the graphics chip still busy with the last picture? Drawing calls return at once, so without this question a weak chip collects a long queue and the shutter button waits behind it. */
let fence = null;
let fenceStart = 0;
export let lastFrameTime = 0;
export const gpuBusy = () => {
  if (!fence) {
    return false;
  }
  if (gl.isContextLost()) {
    fence = null;
    return false;
  }
  if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - fenceStart < 4000) {
    return true;
  }
  lastFrameTime = performance.now() - fenceStart;
  gl.deleteSync(fence);
  fence = null;
  return false;
};
export function drawPhoto(out, c, o) {
  o = o || {};
  if (!initWebgl() || !loadedScenes[c.scene]) {
    return null;
  }
  const w = window.SIMQ ? 300 : o.w || out.width;
  const h = Math.round(w / 1.5);
  if (glCanvas.width !== w || glCanvas.height !== h) {
    glCanvas.width = w;
    glCanvas.height = h;
  }
  const photos = photosOf(c);
  const done = photos.length > 1 ? joinPhotos(photos, o, w, h) : paint(c, o, w, h, null);
  if (gl.isContextLost()) {
    forgetContext();
    return null;
  }
  const x = out.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(glCanvas, 0, 0, out.width, out.height);
  if (fence) {
    gl.deleteSync(fence);
  }
  fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  fenceStart = performance.now();
  gl.flush();
  return done;
}
/* Every photo of the bracket goes into a texture of its own, and then all of them into one picture. The textures leave at once, because a phone has little room for them. */
function joinPhotos(photos, o, w, h) {
  let done = null;
  const targets = photos.map((c, i) => {
    const target = renderTarget('join' + i, w, h, true, true);
    const drawn = paint(c, o, w, h, target.f);
    done = c === photos[photos.length >> 1] ? drawn : done;
    return target;
  });
  gl.useProgram(programs.J.p);
  const u = programs.J.u;
  for (let i = 0; i < 5; i++) {
    bind(i, targets[Math.min(i, targets.length - 1)].t, u['P' + i]);
    if (i < targets.length) {
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.uniform2f(u.R, w, h);
  gl.uniform1i(u.n, targets.length);
  gl.uniform1i(u.levels, Math.floor(Math.log2(h)) - 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  photos.forEach((_, i) => dropTarget('join' + i));
  return done;
}
/* One photo, onto the canvas of the graphics chip or into a texture (into), where its alpha says how well each place is exposed. */
function paint(c, o, w, h, into) {
  const L = loadedScenes[c.scene];
  const s = SCENES[c.scene];
  const r = resolveExposure(c);
  let b = blursOf(c, r);
  let k = cropOf(c);
  if (c.loupe && c.af === 'M' && !o.shot) {
    // the focus magnifier: a small part of the view, with everything in it as much larger
    const u = magnified(c);
    k = { z: k.z * LOUPE, cx: u.x, cy: u.y };
    b = Object.assign({}, b, { star: 0 });
    ['k', 'motion', 'bgMotion', 'shake', 'trail'].forEach(n => (b[n] *= LOUPE));
  }
  const hi = o.q !== 'live';
  const ns = window.SIMQ ? 14 : hi ? o.n || 150 : 44;
  const big = (80 * w) / 1080;
  gl.viewport(0, 0, w, h);
  const A = renderTarget('a', w, h);
  const M = renderTarget('m', w, h, true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, A.f);
  gl.disable(gl.BLEND);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const ck = b.k * w * 0.5;
  const qf = b.fo.q;
  const lt = Math.log2(r.Tv);
  const sea = L.mid ? smoothed(lt) : null; // a place that is all water has two more pictures of itself, with smoother waves
  L.layers.forEach((L0, i) => {
    const goes = moves(c.scene, L0.n);
    const size = (goes && c.ms) || 1; // it came nearer: larger in the picture, and all its distances shorter
    const kk =
      goes && (c.mx || c.my || size !== 1)
        ? { z: k.z * size, cx: 0.5 + (k.cx - 0.5 - c.mx) / size, cy: 0.5 + (k.cy - 0.5 - c.my) / size }
        : k;
    const waves = waterIn(s, L0.n, lt); // water in a layer of its own: pose 0 a short exposure, then longer ones, and smooth water below them
    if (waves && !waves.left) {
      return;
    }
    const l = tileFor(L0, kk, waves ? 0 : c.pose);
    const K = [0.5 + (kk.cx - l.k[0]) * l.k[2], 0.5 + (kk.cy - l.k[1]) * l.k[2], kk.z / l.k[2]];
    const lo = l.lo * size;
    const span = (l.hi - l.lo) * size;
    gl.disable(gl.BLEND);
    gl.useProgram(programs.L.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, M.f);
    const u = programs.L.u;
    bind(0, l.c, u.C);
    const mix = !i && L.lamps ? lampMix(c) : null;
    if (mix) {
      bind(1, lampTextureOf(L, mix.lamp), u.C2);
      bind(2, lampTextureOf(L, mix.card), u.C3);
    } else {
      bind(1, waves ? tileFor(L0, kk, 1).c : (!i && L.mid) || l.c, u.C2);
      bind(2, waves ? tileFor(L0, kk, waves.w[2] ? 2 : 0).c : (!i && L.long) || l.c, u.C3);
    }
    /* With both lamps, card and backdrop four of them are needed at once. */
    [0, 1].forEach(j => {
      const more = mix && mix.more[j];
      const on = more && more.w[1] > 0;
      bind(4 + j, on ? lampTextureOf(L, more.n) : l.c, u['C' + (4 + j)]);
      gl.uniform3fv(u['W' + (4 + j)], on ? more.w : [0, 0, 0]);
    });
    gl.uniform3fv(u.KT, l.k);
    let tg = 0;
    if (s.cars && i === 0) {
      const sec = Math.min(r.Tv, 30);
      const tr = drawTrails(L, sec, c.ct || 0);
      bind(3, tr.t, u.TR);
      tg = sec < 0.06 ? 9 : clamp(9 / sec, 1.5, 9);
    } else {
      (gl.uniform1i(u.TR, 3), bind(3, l.c));
    }
    gl.uniform1f(u.TG, tg);
    gl.uniform3fv(
      u.W,
      mix ? mix.parts : waves ? waves.w : !i && sea ? [sea.w[0] * sea.left, sea.w[1] * sea.left, 1 - sea.left] : [1, 0, 0]
    );
    gl.uniform1f(u.O, waves ? waves.left : 1);
    gl.uniform4f(u.K, K[0], K[1], K[2], 0);
    gl.uniform1f(u.A, i ? 1 : 0);
    const mv = goes ? b.motion : -b.bgMotion;
    let px = Math.abs(mv) * w;
    gl.uniform2f(u.V, mv, goes && !s.wheels ? mv * 0.03 : 0); // wheels stay on the road
    const wh = s.wheels && s.wheels.n === L0.n ? s.wheels : null;
    if (wh) {
      // they roll without slipping: the way so far sets how far they have turned, the shutter speed how far they turn during the photo
      const way = ((c.mx || 0) * 23.3 * s.subj.z) / s.f0;
      const turn = (s.move * r.Tv) / wh.r;
      gl.uniform2f(u.wt, way / wh.r, turn);
      wh.at.forEach((a, j) => {
        gl.uniform2f(u['wc' + j], a[0], a[1]);
        gl.uniform4f(u['wm' + j], a[2], a[3], a[4], a[5]);
      });
      px = Math.max(px, turn * wh.at[0][2] * k.z * w);
    }
    gl.uniform1i(u.wn, wh ? 1 : 0);
    const turns = s.sky && s.sky.n === L0.n && b.turn;
    if (turns) {
      px = b.trail * w * 3; // a star is so small that the steps have to be close together
    }
    gl.uniform4f(u.sk, ...(turns ? s.sky.pole : [0, 0, 0]), turns || 0);
    gl.uniform2f(u.fr, 23.3 / s.f0, -23.3 / 1.5 / s.f0);
    gl.uniform1i(u.n, px < 0.8 ? 1 : clamp(Math.ceil(px / (hi ? 1.6 : 4)), 4, hi ? 110 : 30));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, M.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    const rm = Math.min(big, Math.max(Math.abs(L0.lo * size - qf), Math.abs(L0.hi * size - qf)) * ck);
    gl.useProgram(programs.D.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, A.f);
    const v = programs.D.u;
    bind(0, M.t, v.C);
    bind(1, l.d, v.D);
    gl.uniform4f(v.K, K[0], K[1], K[2], 0);
    gl.uniform2f(v.R, w, h);
    gl.uniform1f(v.qf, (qf - lo) / span);
    gl.uniform1f(v.ck, ck * span);
    gl.uniform1f(v.rm, rm);
    gl.uniform1i(v.n, ns);
    gl.uniform4f(
      v.B,
      b.blades,
      clamp((b.open - 0.6) / 1.6, 0, 1) * 0.85,
      Math.pow(2, b.open / 2) * 1.02,
      b.open < 2.4 ? 0.85 * Math.pow(2, b.open / 2) : 0
    );
    if (i) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  const st = lampRays(c, b);
  const m1 = w / 1080;
  if (st.length) {
    gl.useProgram(programs.R.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, A.f);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const u = programs.R.u;
    gl.uniform1f(u.ry, b.rays);
  }
  st.forEach(l => {
    const u = programs.R.u;
    const wd = Math.max(l.wd * m1, 0.6);
    const k = (l.k * l.wd * m1 * m1 * m1) / wd;
    const R = Math.min(w * 0.22, Math.sqrt((k * Math.max(...l.L)) / 0.003));
    if (R < 2) {
      return;
    }
    gl.viewport(l.u * w - R, (1 - l.v) * h - R, R * 2, R * 2);
    gl.uniform3fv(u.L, l.L);
    gl.uniform1f(u.R, R);
    gl.uniform1f(u.k, k);
    gl.uniform1f(u.wd, wd);
    gl.uniform1f(u.r0, l.r0 * m1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  gl.viewport(0, 0, w, h);
  gl.disable(gl.BLEND);
  gl.useProgram(programs.F.p);
  gl.bindFramebuffer(gl.FRAMEBUFFER, into);
  const u = programs.F.u;
  bind(0, A.t, u.C);
  gl.uniform2f(u.R, w, h);
  const sh = Math.min(b.shake, 0.05);
  const sp = sh * w;
  gl.uniform2f(u.SH, sh, sh * 1.5);
  gl.uniform1i(u.n, sp < 0.7 ? 1 : clamp(Math.ceil(sp * 1.4), 5, hi ? 48 : 16));
  gl.uniform1f(u.G, Math.pow(2, (r.off + sceneLift(c)) / 3));
  const nz = o.clean ? 0 : (Math.pow(2, r.S / 3) / 210000) * (1080 / w);
  gl.uniform1f(u.NS, nz < 1e-5 ? 0 : nz);
  const hole = r.N + closeLoss(c); // how small the opening acts
  gl.uniform1f(u.soft, hole > 22 ? ((hole - 21) * 0.22 * w) / 1080 : 0);
  gl.uniform1f(u.seed, (c.seed * 7.13) % 50);
  gl.uniform1f(u.vig, r.N - r.nmin < 5 ? 0.34 - 0.05 * (r.N - r.nmin) : 0.08);
  const m = s.wbm && s.wbm[c.wb] != null ? s.wbm[c.wb] : c.wb;
  gl.uniform3f(u.wb, Math.exp(m * 0.085), 1, Math.exp(-m * 0.11));
  gl.uniform1i(u.wt, into ? 1 : 0);
  gl.uniform1i(u.zb, c.zebra && !o.shot ? 1 : 0);
  gl.uniform1i(u.pk, c.peak && c.af === 'M' && !o.shot ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return { r, b };
}
export function histogram(src) {
  const g = histogram.c || (histogram.c = document.createElement('canvas'));
  g.width = 120;
  g.height = 80;
  const x = g.getContext('2d', { willReadFrequently: true });
  x.drawImage(src, 0, 0, 120, 80);
  const d = x.getImageData(0, 0, 120, 80).data;
  const H = new Float32Array(64);
  let hi = 0;
  let lo = 0;
  let sum = 0;
  const n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) {
    const y = d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
    H[Math.min(63, y >> 2)]++;
    sum += y;
    if (y > 250) {
      hi++;
    }
    if (y < 5) {
      lo++;
    }
  }
  return { H, hi: hi / n, lo: lo / n, mean: sum / n };
}
