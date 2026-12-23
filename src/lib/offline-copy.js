/* The offline copy: the whole trainer in one HTML file.
   scripts/build.mjs makes it with composeOffline(). Inside Claude the page makes the same file itself, because there it cannot offer a download from a server. */

const TAG = /<link rel="stylesheet" href="([^"]+)">|<script src="([^"]+)"><\/script>/g;

/* The files that a page needs: its own, and every pack of pictures. */
export function offlineFiles(shell, packs) {
  return [...new Set([...shell.matchAll(TAG)].map(match => match[1] || match[2]).concat(packs))];
}

/* shell: index.html as text, packs: names of the picture packs, text: { file name: content } */
export function composeOffline(shell, packs, text) {
  const script = file => '<script>' + text[file].replaceAll('</' + 'script', '<\\/script') + '</' + 'script>';
  return shell.replace('<html lang="en">', '<html lang="en" data-offline>').replace(TAG, (_, style, file) => {
    if (style) {
      return '<style>' + text[style] + '</style>';
    }
    return file === packs[0] ? packs.map(script).join('\n') : script(file);
  });
}

/* say(done, all) is called after every file. */
export async function buildOfflineCopy(say) {
  const get = async path => {
    const response = await fetch(path);
    if (!response.ok) {
      throw Error(path + ': ' + response.status);
    }
    return response.text();
  };
  const { shell, packs } = JSON.parse(await get('offline.json'));
  const files = offlineFiles(shell, packs);
  const text = {};
  let done = 0;
  await Promise.all(
    files.map(async file => {
      text[file] = await get(file);
      if (text[file].length < 40 || /^\s*<(!doctype|html)/i.test(text[file])) {
        throw Error('odd file: ' + file);
      }
      say(++done, files.length);
    })
  );
  return composeOffline(shell, packs, text);
}
