/* Where the trainer is running: as a website, inside a Claude artifact, or as the one-file offline copy. */

export const isOfflineCopy = document.documentElement.hasAttribute('data-offline');
export const inClaude = !isOfflineCopy && !!(window.claude && window.claude.use); // the offline copy is marked by composeOffline()
export const claudeAnswers = (async () => {
  try {
    const s = inClaude ? await window.claude.use('sample') : null;
    if (!s) {
      return null;
    }
    let im = false;
    try {
      im = !!(await s.limits()).images;
    } catch (e) {}
    return { fn: s, im };
  } catch (e) {
    return null;
  }
})(); // asking Claude, or null where that cannot work
export const OFFLINE_NAME = 'a6700-trainer-offline.html';
