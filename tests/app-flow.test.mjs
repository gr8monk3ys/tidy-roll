// Drives extension/app/app.js the way a person does: pick a folder, swipe,
// confirm, tidy another one. The DOM and the folder are in-memory stand-ins.
import { test, describe, before, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { installDom } from './support/fake-dom.mjs';
import { FakeFile, FakeFolder } from './support/fake-folder.mjs';
import { TRASH_FOLDER } from '../extension/app/files.js';

let folder;
const ui = installDom({ pickFolder: async () => folder });
const { $ } = ui;

/** Let pending promises run, then the 380 ms card animation. */
const settle = async (ms = 400) => {
  for (let i = 0; i < 50; i++) await new Promise(setImmediate);
  mock.timers.tick(ms);
  for (let i = 0; i < 50; i++) await new Promise(setImmediate);
};

const open = async (...names) => {
  folder = new FakeFolder('Pics', names.map((name) => new FakeFile(name, 'x'.repeat(100))));
  await $('#btn-again').click();
  await $('#btn-pick').click();
  await settle();
  assert.equal(ui.screen(), '#screen-deck');
};

before(async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  await import('../extension/app/app.js');
  await settle();
});

beforeEach(() => localStorage.setItem('tidy-roll:lifetime', '{"reviewed":0,"tossed":0,"bytes":0}'));

describe('tidying a folder', () => {
  test('every id the script looks up is in app.html', async () => {
    const html = await readFile(new URL('../extension/app/app.html', import.meta.url), 'utf8');
    const source = await readFile(new URL('../extension/app/app.js', import.meta.url), 'utf8');
    const used = new Set([...source.matchAll(/'#([a-z][\w-]*)'/g)].map((match) => match[1]));
    assert.ok(used.size > 20);
    for (const id of used) assert.ok(html.includes(`id="${id}"`), `#${id} is not in app.html`);
  });

  test('two folders in a row can both be confirmed', async () => {
    for (let round = 0; round < 2; round++) {
      await open('a.jpg', 'b.jpg');
      ui.key('ArrowLeft');
      ui.key('ArrowRight');
      await settle();
      assert.equal(ui.screen(), '#screen-summary');
      await $('#btn-confirm').click();
      await settle();
      assert.equal(ui.screen(), '#screen-done', `round ${round + 1}`);
      assert.deepEqual(folder.names(), ['b.jpg', TRASH_FOLDER]);
    }
    assert.deepEqual(ui.lifetime(), { reviewed: 4, tossed: 2, bytes: 200 });
  });

  test('"Keep everything" moves nothing and claims nothing', async () => {
    await open('a.jpg', 'b.jpg');
    ui.key('ArrowLeft');
    ui.key('ArrowLeft');
    await settle();
    await $('#btn-cancel').click();
    await settle();
    assert.equal(ui.screen(), '#screen-done');
    assert.deepEqual(folder.names(), ['a.jpg', 'b.jpg']);
    assert.equal($('#done-bytes').textContent, '0 B');
    assert.equal($('#done-title').textContent, "Everything's a keeper!");
    assert.deepEqual(ui.lifetime(), { reviewed: 2, tossed: 0, bytes: 0 });
  });

  test('undoing the last card as it flies off goes back to the deck', async () => {
    await open('a.jpg');
    ui.key('ArrowLeft');
    ui.key('z');
    await settle();
    assert.equal(ui.screen(), '#screen-deck');
    ui.key('ArrowRight');
    await settle();
    assert.equal(ui.screen(), '#screen-done');
  });

  test('the summary is locked while files are being moved', async () => {
    await open('a.jpg', 'b.jpg');
    ui.key('ArrowLeft');
    ui.key('ArrowLeft');
    await settle();
    const restore = $('#summary-grid').querySelectorAll('.restore');
    const running = $('#btn-confirm').click();
    await Promise.all(restore.map((button) => button.click()));
    await running;
    await settle();
    assert.deepEqual(folder.names(), [TRASH_FOLDER]);
    assert.equal($('#done-tossed').textContent, '2');
  });

  test('previews are released when the session ends', async () => {
    const live = new Set();
    mock.method(URL, 'createObjectURL', () => { const url = `blob:${live.size}`; live.add(url); return url; });
    mock.method(URL, 'revokeObjectURL', (url) => live.delete(url));
    await open('a.jpg', 'b.jpg');
    await settle();
    assert.equal(live.size, 2);
    ui.key('ArrowRight');
    ui.key('ArrowRight');
    await settle();
    assert.equal(live.size, 0);
    mock.restoreAll();
  });
});
