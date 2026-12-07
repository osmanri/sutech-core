// Write the Su-Tech colour scheme and fonts into ppt/theme/theme1.xml of a pptxgenjs file.
// pptxgenjs keeps its default Office theme; the deck uses scheme colours (SchemeColor) and +mj/+mn fonts,
// so the theme decides what they look like.
const fs = require('fs');
const JSZip = require('jszip');

async function applyTheme(file, theme) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const names = Object.keys(zip.files).filter(n => /^ppt\/theme\/theme\d+\.xml$/.test(n));
  for (const n of names) {
    let x = await zip.file(n).async('string');
    x = x.replace(/<a:clrScheme name="[^"]*">[\s\S]*?<\/a:clrScheme>/, () => {
      const c = theme.colors;
      const sys = (tag, v) => `<a:${tag}><a:srgbClr val="${v}"/></a:${tag}>`;
      return `<a:clrScheme name="${theme.name}">` + ['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5',
        'accent6', 'hlink', 'folHlink'].map(k => sys(k, c[k])).join('') + '</a:clrScheme>';
    });
    x = x.replace(/(<a:majorFont>\s*<a:latin typeface=")[^"]*"/, `$1${theme.headFontFace}"`)
         .replace(/(<a:minorFont>\s*<a:latin typeface=")[^"]*"/, `$1${theme.bodyFontFace}"`);
    if (!x.includes(theme.headFontFace) || !x.includes(`name="${theme.name}"`)) throw new Error(`${n}: theme not applied`);
    zip.file(n, x);
  }
  if (!names.length) throw new Error('no theme part found');
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

module.exports = { applyTheme };
