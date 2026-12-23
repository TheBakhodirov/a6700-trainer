/* Makes the website work without internet and lets people install it. The list of files is written by vite-plugin-pwa, see vite.config.js.
   A new version is downloaded in the background and takes over the next time the trainer is opened, never in the middle of a lesson. */

const loaded = () => document.readyState === 'complete' || new Promise(done => addEventListener('load', done, { once: true }));

export async function installOffline() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) {
    return;
  }
  try {
    const registration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    if (registration.waiting && navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      // While the old version still delivers this page, the browser may never let the new one take over. So the page finishes first.
      await loaded();
      await new Promise(done => setTimeout(done, 1000));
      registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
    }
  } catch (error) {
    console.warn('The trainer will not work offline here.', error);
  }
}
