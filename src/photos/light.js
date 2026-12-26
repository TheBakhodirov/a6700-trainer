/* How bright a photo is, counted pixel by pixel. */

/* data: the pixels of a canvas. white and black: the part of the photo without any detail, mean: 0 to 255, bins: 64 steps from dark to bright */
export function measureLight(data) {
  const bins = new Float32Array(64);
  let white = 0;
  let black = 0;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const y = data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
    bins[y >> 2]++;
    sum += y;
    if (y > 252) {
      white++;
    }
    if (y < 3) {
      black++;
    }
  }
  const n = data.length / 4;
  return { bins, white: white / n, black: black / n, mean: sum / n };
}
