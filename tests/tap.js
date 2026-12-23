import { go } from './lib.js';

go({ n: 'tap', w: 1200, h: 800, hash: '#studio' }, async p => {
  await p.waitForTimeout(1500);
  await p.click('.sc[data-s=cafe]');
  await p.waitForTimeout(1500);
  const b = await p.locator('.vf canvas.v').boundingBox();
  await p.mouse.click(b.x + b.width * 0.72, b.y + b.height * 0.8);
  await p.waitForTimeout(300);
  console.log(await p.$eval('.af', e => e.style.left + ' ' + e.style.top));
});
