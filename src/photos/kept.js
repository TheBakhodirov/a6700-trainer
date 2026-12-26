/* The photos you added to assignments: small copies of the last two for each, only on this device. They are too large for the storage that holds your progress, and they are not in a backup. */

import { STORE_KEY } from '../progress/storage.js';
import { whenForgotten } from '../progress/store.js';

export const KEPT_MAX = 2;
const memory = new Map(); // where the browser keeps nothing, the photos stay until the page is closed
const opened = new Promise(done => {
  try {
    const ask = indexedDB.open(STORE_KEY + '.photos', 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore('own');
    ask.onsuccess = () => done(ask.result);
    ask.onerror = () => done(null);
  } catch (e) {
    done(null);
  }
});
/* Runs one request and gives its result, or undefined when that did not work. */
async function run(mode, work) {
  const db = await opened;
  return new Promise(done => {
    try {
      const t = db.transaction('own', mode);
      const r = work(t.objectStore('own'));
      t.oncomplete = () => done({ value: r.result });
      t.onerror = t.onabort = () => done(undefined);
    } catch (e) {
      done(undefined);
    }
  });
}
const isKept = x => x && x.e && typeof x.e === 'object' && (x.blob === null || x.blob instanceof Blob);

/* A photo is {e: settings from the file, light: {white, black, mean} or null, blob: small copy or null, name, size, t: when it was added}. The newest comes first. */
export async function keptPhotos(id) {
  if (memory.has(id)) {
    return memory.get(id);
  }
  const r = await run('readonly', s => s.get(id));
  return r && Array.isArray(r.value) ? r.value.filter(isKept).slice(0, KEPT_MAX) : [];
}
/* Resolves to false when the photos will be gone after the page is closed. */
export async function keepPhotos(id, list) {
  const r = await run('readwrite', s => (list.length ? s.put(list, id) : s.delete(id)));
  if (r) {
    memory.delete(id);
  } else {
    memory.set(id, list);
  }
  return !!r;
}
whenForgotten(() => {
  memory.clear();
  run('readwrite', s => s.clear());
});
