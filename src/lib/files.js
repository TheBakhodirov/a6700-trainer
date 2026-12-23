/* Saving a file, in a normal browser and inside Claude. */

import { inClaude } from './platform.js';

let downloads = null;
const downloadsReady = inClaude
  ? Promise.resolve(window.claude.use('downloads')).then(
      d => (downloads = d),
      () => null
    )
  : Promise.resolve(null);
const SAVE_ERRORS = {
  declined: 'Not saved. Press the button again when you are ready.',
  rate_limited: 'Another save window is open, or there were many saves in a row. Wait a moment and try again.',
  host_unavailable: 'This app cannot save files. Open the trainer in a web browser on a computer and try there.',
  extension_not_enabled: 'This view cannot save this kind of file.',
  rejected_extension: 'This view cannot save this kind of file.'
};
export async function saveFile(name, data, type) {
  // resolves to [worked, message]
  if (inClaude) {
    const d = downloads || (await Promise.race([downloadsReady, new Promise(r => setTimeout(r, 6000))]));
    if (!d) {
      return [0, 'This view cannot save files.'];
    }
    try {
      await d.save({ filename: name, data: type ? new Blob([data], { type }) : data });
      return [1, `Saved: ${name}.`];
    } catch (e) {
      return [0, SAVE_ERRORS[e && e.code] || 'Saving did not work here.'];
    }
  }
  const u = URL.createObjectURL(new Blob([data], { type: type || 'text/plain' }));
  const a = document.createElement('a');
  a.href = u;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  return [1, `Look for ${name} in your downloads folder.`];
}
