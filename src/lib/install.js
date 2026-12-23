/* Makes the website work without internet and lets people install it. The list of files is written by vite-plugin-pwa, see vite.config.js.
   A new version is downloaded in the background and takes over the next time the trainer is opened, never in the middle of a lesson. */

export async function installOffline() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) {
    return;
  }
  try {
    const registration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    if (registration.waiting && navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  } catch (error) {
    console.warn('The trainer will not work offline here.', error);
  }
}
