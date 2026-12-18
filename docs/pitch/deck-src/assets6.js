// Assets for the dark deck: icons in four colours, glow blobs, dot grid and the base background.
// Run in the build folder: node ../assets6.js   (writes m/ and img/)
// Icons are Phosphor (MIT, npm @phosphor-icons/core). Every quoted word in deck7.js and deck-canva.js that is
// a Phosphor icon name gets rendered, so a new icon on a slide needs no edit here.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const C = { white: '#ffffff', lime: '#81ca2a', deep: '#00382a', pale: '#b9e07a' };
const ICONS = path.join(__dirname, 'node_modules', '@phosphor-icons', 'core', 'assets', 'regular');
const src = ['deck7.js', 'deck-canva.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
const N = [...new Set(src.match(/'[a-z][a-z-]*'/g).map(s => s.slice(1, -1)))].filter(n => fs.existsSync(path.join(ICONS, `${n}.svg`)));

(async () => {
  fs.mkdirSync('m', { recursive: true }); fs.mkdirSync('img', { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 4 });
  for (const n of N) for (const c of Object.keys(C)) {
    const svg = fs.readFileSync(path.join(ICONS, `${n}.svg`), 'utf8').replace('<svg ', `<svg width="128" height="128" style="display:block;color:${C[c]}" `);
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await (await p.$('svg')).screenshot({ path: `m/${n}-${c}.png`, omitBackground: true });
    if (c === 'lime') fs.copyFileSync(`m/${n}-lime.png`, `img/d-${n}-lime.png`);   // corner decorations
  }
  // glow blobs
  const g = await b.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 0.36 });   // soft blobs need no detail: 360 px keeps the deck small
  for (const [name, col, a] of [['glow-lime', '129,202,42', .55], ['glow-green', '60,156,36', .6], ['glow-white', '200,255,190', .28]]) {
    await g.setContent(`<html><body style="margin:0;background:transparent"><div id="g" style="width:1000px;height:1000px;background:radial-gradient(circle at 50% 50%, rgba(${col},${a}) 0%, rgba(${col},${a * 0.45}) 30%, rgba(${col},0) 68%)"></div></body></html>`);
    await (await g.$('#g')).screenshot({ path: `m/${name}.png`, omitBackground: true });
  }
  // dot grid used in the corners (6 x 4 dots)
  const d = await b.newPage({ viewport: { width: 580, height: 360 }, deviceScaleFactor: 1 });
  let grid = '';
  for (let x = 0; x < 6; x++) for (let y = 0; y < 4; y++) grid += `<circle cx="${40 + x * 100}" cy="${40 + y * 93}" r="9" fill="#b9e07a"/>`;
  await d.setContent(`<html><body style="margin:0;background:transparent"><svg id="d" xmlns="http://www.w3.org/2000/svg" width="580" height="360">${grid}</svg></body></html>`);
  await (await d.$('#d')).screenshot({ path: 'm/dots.png', omitBackground: true });
  // base background: deep emerald gradient + faint dot grid + grain
  const bg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  let dots = '';
  for (let x = 40; x < 1920; x += 48) for (let y = 36; y < 1080; y += 48) dots += `<circle cx="${x}" cy="${y}" r="1.4" fill="#b9e07a" fill-opacity=".09"/>`;
  await bg.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs>
  <linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#003527"/><stop offset=".55" stop-color="#002a20"/><stop offset="1" stop-color="#001d17"/></linearGradient>
  <filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".05"/></feComponentTransfer></filter></defs>
  <rect width="1920" height="1080" fill="url(#b)"/>${dots}<rect width="1920" height="1080" filter="url(#n)"/></svg></body></html>`);
  await bg.screenshot({ path: 'm/base.jpg', type: 'jpeg', quality: 88 });
  await b.close();
  console.log('icons:', N.length, '· assets ok');
})();
