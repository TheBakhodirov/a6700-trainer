/* The browser storage of this device. */

import { randomId } from '../lib/random.js';

export const STORE_KEY = 'a6700trainer.v1';
export const disk = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
      return true;
    } catch (e) {
      return false;
    }
  },
  del(k) {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  }
};
export const DEVICE_ID =
  disk.get(STORE_KEY + '.dev') ||
  (d => {
    disk.set(STORE_KEY + '.dev', d);
    return d;
  })(randomId());
export let canSave = disk.set(STORE_KEY + '.t', '1') && disk.get(STORE_KEY + '.t') === '1';
export function setCanSave(value) {
  return (canSave = value);
}
disk.del(STORE_KEY + '.t'); // false while this browser cannot keep progress
