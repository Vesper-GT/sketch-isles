'use strict';

const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
  .replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');

function build() {
  const order = ['land', 'letter', 'world', 'coast', 'plane', 'sound', 'flying', 'dusk', 'hud', 'app'];
  const files = ['vendor/three.min.js', ...order.map(name => 'src/' + name + '.js')];
  const scripts = files.map(file =>
    '<script>\n' + read(file).replace(/<\/script/ig, '<\\/script') + '\n</script>'
  ).join('\n');
  // Exported postcards clone the document element, so the notices belong inside it.
  const notices = '<!--\nSketch Isles\n' + read('LICENSE') +
    '\nThree.js r160\n' + read('vendor/LICENSE') + '\n-->';
  return read('src/index.html')
    .replace('</title>', () => '</title>\n' + notices)
    .replace('/*STYLE*/', () => read('src/style.css'))
    .replace('<!--CODE-->', () => scripts);
}

if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, '一笔群岛.html'), build());
  console.log('Built 一笔群岛.html');
}
module.exports = build;
