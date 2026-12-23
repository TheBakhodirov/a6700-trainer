import { defaultClientConditions, defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/* Two builds from the same source. scripts/build.mjs runs both.
   web:      the website, with hashed files and an installable, offline-ready app
   artifact: plain files for a Claude artifact. The offline copy is made from these */
export default defineConfig(({ command, mode }) => {
  const artifact = mode === 'artifact';
  const web = !artifact && command === 'build';

  return {
    base: './',
    mode: command === 'build' && !artifact ? 'web' : mode,
    publicDir: artifact ? false : 'public',
    resolve: {
      // picks the right file for "#assets", see "imports" in package.json
      conditions: artifact ? ['artifact', ...defaultClientConditions] : defaultClientConditions
    },
    build: {
      target: 'es2022',
      cssTarget: ['chrome123', 'safari17.5', 'firefox120'], // the first ones with light-dark(). Rewritten for older browsers it would ignore the dark cameras
      emptyOutDir: true,
      modulePreload: false,
      assetsInlineLimit: artifact ? 1e6 : 0,
      cssCodeSplit: !artifact,
      chunkSizeWarningLimit: 1500,
      rollupOptions: artifact
        ? {
            output: {
              format: 'iife',
              codeSplitting: false,
              entryFileNames: 'app.js',
              assetFileNames: '[name][extname]'
            }
          }
        : {}
    },
    plugins: [
      process.env.TRAINER_TEST && exposeForTests(),
      web &&
        VitePWA({
          injectRegister: false,
          registerType: 'prompt',
          manifest: {
            name: 'a6700 photo trainer',
            short_name: 'a6700 trainer',
            description: 'Learn photography before you own a camera.',
            start_url: './',
            scope: './',
            display: 'standalone',
            background_color: '#141414',
            theme_color: '#141414',
            icons: [
              { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
              { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
              { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
            ]
          },
          workbox: {
            globPatterns: ['**/*.{html,js,css,woff2,webp,svg,png}'],
            maximumFileSizeToCacheInBytes: 3e6
          }
        })
    ]
  };
});

/* The checks in tests/ look inside the trainer. This makes every exported name reachable from the page, in test builds only. */
function exposeForTests() {
  return {
    name: 'expose-for-tests',
    transform(code, id) {
      return id.endsWith('/src/main.js') ? `import '../tests/expose.js';\n${code}` : null;
    }
  };
}
