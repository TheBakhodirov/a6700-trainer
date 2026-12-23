/* The pictures of the artifact and of the offline copy. A page inside Claude may not load picture files, and the offline copy is one single file,
   so scripts/build.mjs writes each scene and each set of pictures as a small script that holds them as text: PACKS.cafe = {…}. */

const loading = {};

function pack(name) {
  const ready = () => window.PACKS && window.PACKS[name];
  if (ready()) {
    return Promise.resolve(ready());
  }
  loading[name] ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `scenes/${name}.js`;
    script.onload = () => (ready() ? resolve(ready()) : reject(Error('no pack ' + name)));
    script.onerror = () => {
      delete loading[name];
      reject(Error('load ' + script.src));
    };
    document.head.append(script);
  });
  return loading[name];
}

/* The thumbnails are in the page from the start. */
export const THUMBS = (window.PACKS && window.PACKS.thumbs) || {};

export const loadPictures = pack;

export const loadSceneData = pack;
