/* The pictures of the website: normal files, loaded when they are needed.
   The artifact and the offline copy use packs.js instead, which offers the same three things. See "imports" in package.json and vite.config.js. */

const sceneFiles = import.meta.glob('./scenes/*/scene.json', { import: 'default' });
const scenePictures = import.meta.glob('./scenes/*/*.webp', { eager: true, query: '?url', import: 'default' });
const pictures = import.meta.glob('./pictures/*/*.webp', { eager: true, query: '?url', import: 'default' });

function group(name) {
  const start = `./pictures/${name}/`;
  const files = Object.entries(pictures).filter(([path]) => path.startsWith(start));
  return Object.fromEntries(files.map(([path, url]) => [path.slice(start.length, -'.webp'.length), url]));
}

/* One small picture for each scene: { cafe: address, … } */
export const THUMBS = group('thumbs');

/* A set of pictures by name. name: series (the portrait walk, the lamp, times of day), sprites (the gull) or pano (the framing game). */
export async function loadPictures(name) {
  return group(name);
}

/* The layers of one scene, with an address for every picture. */
export async function loadSceneData(id) {
  const folder = `./scenes/${id}/`;
  const read = sceneFiles[folder + 'scene.json'];
  if (!read) {
    throw Error('no scene ' + id);
  }
  return JSON.parse(JSON.stringify(await read()), (key, value) => scenePictures[folder + value] || value);
}
