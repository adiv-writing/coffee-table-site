import {journeys} from './config.mjs';
// Run from the project root. All generated files stay in a fresh, ignored directory.
import fs from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const dir = fs.mkdtempSync('.preview-tests-');
const read = file => fs.readFileSync(file, 'utf8');
const write = (file, text) => fs.writeFileSync(dir + '/' + file, text);
const output = file => read(dir + '/' + file);
const check = file => {
  if (!/^[\w.-]+$/.test(file) || file === '..') throw Error('Unexpected output: ' + file);
  return dir + '/' + file;
};
const sources = new Map();
function poem(slug, title, date, theme = 'Romance', status = 'Published') {
  const data = {
    title, publicationDate: date, magazine: 'Test Quarterly', tags: [theme].flat(), status,
    authorNote: '', poem: ['Line one & two', '', '<last line>'], overview: ['Test notes'],
    images: slug === 'fallen-angels' ? [{ src: 'images/missing.jpg', alt: 'Unavailable draft' }] : []
  };
  sources.set(slug, 'registerPoem(' + JSON.stringify(data) + ')');
}
poem('aster', 'Aster', '2026-11-01');
poem('fallen-angels', 'Fallen Angels', '2026-12-02');
poem('zephyr', 'Zephyr', '2026-12-05');
poem('extra', 'Other', '2026-12-03', 'Nature');
poem('later', 'Later', '2027-01', ['Quirky', 'Micro', 'Historical'], 'Upcoming');

// Give the real generator a private filesystem for its inputs and outputs.
const files = {
  readdirSync: path => path === 'poems' ? [...sources.keys()] : fs.readdirSync(dir),
  existsSync: path => path.startsWith('poems/') || fs.existsSync(check(path)),
  readFileSync(path) {
    if (path.startsWith('poems/')) return sources.get(path.split('/')[1]);
    if (path === 'featured.js') return "const featuredPoemSlug = 'fallen-angels';";
    if (path.startsWith('_build/')) return read(path);
    return output(path);
  },
  writeFileSync: (path, text) => fs.writeFileSync(check(path), text),
  unlinkSync: path => fs.unlinkSync(check(path))
};
write('index.html', read('index.html'));
const generator = read('_build/build.mjs').replace(/^import .*$/gm, '');
const build = () => runInNewContext(generator, { fs: files, runInNewContext });
build();
const original = output('poetry.html');
// Link previews use the opaque artwork, separate from the transparent homepage illustration.
const shareImage = 'https://coffeetablepoetry.com/assets/coffee-table-share.png';
assert.ok(fs.existsSync('assets/coffee-table-share.png'));
for (const tag of ['property="og:image"', 'name="twitter:image"']) {
  assert.ok(output('index.html').includes(tag + ' content="' + shareImage + '"'), 'Wrong preview image for ' + tag);
}
assert.equal(original.match(/data-detail=/g).length, 5);
assert.match(original.replaceAll('&quot;', '"'), /"tags":\["Historical","Micro","Quirky"\]/);
assert.match(output('poem.html'), /Line one &amp; two\n\n&lt;last line&gt;/);
assert.match(output('poem.html'), /Test notes/);
assert.match(output('sitemap.xml'), /poem.html\?poem=fallen-angels/);
assert.doesNotMatch(output('sitemap.xml'), /later/);
assert.ok(!fs.existsSync(check('poem-later.html')));
build();
assert.equal(output('poetry.html'), original);
poem('extra', 'Other', '2026-12-03', 'Nature', 'Upcoming');
build();
assert.ok(!fs.existsSync(check('poem-extra.html')));
poem('extra', 'Other', '2026-12-03', 'Nature');
build();

for (const file of ['page-load.js', 'site-header.js', 'library-context.js', 'poetry.js',
  'reading.js', 'poetry.css', 'styles.css', 'reading.css']) write(file, read(file));
for (const file of ['script.js', 'phrases.js', 'brushstrokes.js', 'favicon.png']) {
  fs.copyFileSync(file, dir + '/' + file);
}
fs.cpSync('assets/fonts', dir + '/assets/fonts', {recursive: true});
for (const file of ['front-page-pic.png', 'handwriting-font.js', 'handwriting-paths.js']) {
  fs.copyFileSync('assets/' + file, dir + '/assets/' + file);
}
fs.copyFileSync('assets/front-page-pic.png', dir + '/recovered-draft.png');
for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.html'))) {
  // Start the probe before the real loader. Never send test visits to analytics.
  const html = output(file).replace(/<script async[^>]*googletagmanager[^>]*><\/script>/,
    () => '<script>window.browserTests = ' + '[' + journeys.map(test => '{name:' + JSON.stringify(test.name) + ',setup:' + test.setup.toString().replace(/^setup/, 'function') + ',steps:[' + test.steps.map(step => '{name:' + JSON.stringify(step.name) + ',run:' + step.run.toString().replace(/^(async\s+)?run/, (_, prefix = '') => prefix + 'function') + '}').join(',') + ']}').join(',') + ']' + ';' + read('tests/helpers/journey.js') + '</script>');
  assert.doesNotMatch(html, /googletagmanager/);
  write(file, html);
}
const frames = [];
for (const {name, width, height = 1100, start = 'poetry.html', hashless} of journeys) {
  const fragment = hashless ? '' : '#' + name + '~0';
  frames.push('<iframe style="position:fixed;top:0;left:0" width="' + width + '" height="' + height + '" src="/case/' + name + '/' + start + fragment + '"></iframe>');
}
write('suite.html', '<body><script>onmessage=e=>document.body.append(Object.assign(document.createElement("pre"),{textContent:e.data}))</script>' + frames.join(''));
export default dir;
