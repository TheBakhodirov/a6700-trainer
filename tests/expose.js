/* Test builds only: every exported name of the trainer becomes a global, so that a check can read and change it inside the page. */

const modules = import.meta.glob(['../src/**/*.js', '!../src/main.js', '!../src/assets/**', '!../src/content/lessons/[0-9]*.js'], {
  eager: true
});

for (const module of Object.values(modules)) {
  for (const name of Object.keys(module)) {
    const setter = module['set' + name[0].toUpperCase() + name.slice(1)];
    Object.defineProperty(window, name, {
      configurable: true,
      get: () => module[name],
      set: value => {
        if (!setter) {
          throw Error(name + ' cannot be changed from outside');
        }
        setter(value);
      }
    });
  }
}
