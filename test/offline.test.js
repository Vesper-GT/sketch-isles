'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const build = require('../build.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('the playable download matches the source and has no remote assets or saved message', () => {
  const page = build();
  assert.equal(read('一笔群岛.html') === page, true, 'Run node build.js before committing');
  assert.doesNotMatch(page, /<!--CODE-->|\/\*STYLE\*\/|<(script|img|link|audio|video)\b[^>]+\b(?:src|href)\s*=|@import\s|url\(\s*["']?https?:/i);
  const payload = page.match(/<script id="payload" type="application\/json">([\s\S]*?)<\/script>/);
  assert.equal(JSON.parse(payload[1]), null);
  const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 11);
  for (const script of scripts) new vm.Script(script[1]);
});

test('both license notices are inside the HTML cloned for postcards', () => {
  const page = build();
  const head = page.slice(page.indexOf('<head>'), page.indexOf('</head>'));
  for (const license of ['LICENSE', 'vendor/LICENSE']) {
    assert.ok(head.includes(read(license).replace(/\r\n?/g, '\n').trim()));
  }
});

// The terrain can run without a DOM or a GPU. Keep Three.js in its browser context.
function terrain() {
  const ctx = vm.createContext({ console });
  ctx.window = ctx;
  vm.runInContext(read('vendor/three.min.js'), ctx);
  vm.runInContext(read('src/land.js'), ctx);
  return ctx.S;
}

test('erasing a channel separates the shores and replay restores the original island', () => {
  const world = terrain();
  const island = { r: 30, pts: [[-70, 0], [70, 0]] };
  const erase = { r: 12, er: true, pts: [[0, -65], [0, 65]] };
  const replay = strokes => {
    world.replay(strokes);
    world.raise();
    return [world.hash, world.height(0, 0), world.ratio];
  };
  const before = replay([island]);
  assert.ok(before[1] > 0);
  const cut = replay([island, erase]);
  assert.ok(cut[1] < 0 && cut[2] < before[2]);
  assert.ok(world.height(-40, 0) > 0 && world.height(40, 0) > 0);
  assert.deepEqual(replay([island]), before);
  assert.equal(replay([])[2], 0);
  assert.equal(world.land.visible, false);
});

test('letter runs survive a postcard round trip and all three preset islands are distinct', () => {
  const world = terrain();
  const runs = [];
  for (let z = -20; z <= 20; z++) runs.push(-20, z, 20);
  world.replay(JSON.parse(JSON.stringify([{ runs }])));
  world.raise();
  assert.equal(Math.round(world.ratio * 421 ** 2), 41 ** 2);
  assert.ok(world.height(0, 0) > 0);
  const hashes = new Set();
  for (const index of [0, 1, 2]) {
    world.replay(world.sample(index));
    world.raise();
    assert.ok(world.land.visible && world.ratio > 0 && world.ratio < 1);
    hashes.add(world.hash);
  }
  assert.equal(hashes.size, 3);
});

test('autopilot returns to the start and clears the terrain on all presets', () => {
  const ctx = vm.createContext({ console });
  ctx.window = ctx;
  vm.runInContext(read('vendor/three.min.js'), ctx);
  vm.runInContext(read('src/land.js'), ctx);
  // Route planning only needs a scene graph. Skip the canvas-painted plane.
  ctx.S.scene = new ctx.THREE.Scene();
  ctx.makePlane = () => ({ root: new ctx.THREE.Group() });
  vm.runInContext(read('src/flying.js'), ctx);
  for (const preset of [0, 1, 2]) {
    const strokes = ctx.S.sample(preset);
    ctx.S.replay(strokes);
    ctx.S.raise();
    const route = ctx.S.route(strokes);
    assert.ok(route.length > 0 && route.points.length > 0);
    assert.ok(route.at(0).distanceTo(route.at(route.length)) < 1e-6);
    assert.ok(route.at(-1).distanceTo(route.at(route.length - 1)) < 1e-6);
    for (const p of route.points) {
      assert.ok(p.y > ctx.S.height(p.x, p.z), 'Route must clear every ridge');
    }
  }
});
