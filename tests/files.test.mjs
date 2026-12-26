import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { scanFolder, executeToss, TRASH_FOLDER } from '../extension/app/files.js';
import { FakeFile, FakeFolder } from './support/fake-folder.mjs';

const ids = (items) => items.map((item) => item.id);

describe('scanFolder', () => {
  test('lists media, and skips hidden files, other types and the tossed folder', async () => {
    const root = new FakeFolder('Pics', [
      new FakeFile('a.jpg'), new FakeFile('b.mp4'), new FakeFile('notes.txt'), new FakeFile('.hidden.jpg'),
      new FakeFolder(TRASH_FOLDER, [new FakeFile('old.jpg')]),
      new FakeFolder('2025', [new FakeFile('c.png')]),
    ]);
    assert.deepEqual(ids(await scanFolder(root)), ['a.jpg', 'b.mp4']);
    assert.deepEqual(ids(await scanFolder(root, { recursive: true })), ['a.jpg', 'b.mp4', '2025/c.png']);
    assert.deepEqual(ids(await scanFolder(root, { includeVideos: false })), ['a.jpg']);
  });

  test('one unreadable file does not lose the rest of the folder', async () => {
    const root = new FakeFolder('Pics', [
      new FakeFile('a.jpg'), new FakeFile('gone.jpg', '', { fail: 'getFile' }), new FakeFile('z.jpg'),
    ]);
    assert.deepEqual(ids(await scanFolder(root)), ['a.jpg', 'z.jpg']);
  });
});

describe('executeToss', () => {
  test('trash mode moves the bytes into the tossed folder without overwriting', async () => {
    const trash = new FakeFolder(TRASH_FOLDER, [new FakeFile('a.jpg', 'older'), new FakeFolder('a (2).jpg')]);
    const root = new FakeFolder('Pics', [new FakeFile('a.jpg', 'newer'), new FakeFile('b.jpg'), trash]);
    const [a] = await scanFolder(root);
    const result = await executeToss(root, [a], 'trash');
    assert.equal(result.moved, 1);
    assert.deepEqual(root.names(), ['b.jpg', TRASH_FOLDER]);
    assert.deepEqual(trash.names(), ['a.jpg', 'a (2).jpg', 'a (3).jpg']);
    assert.equal(trash.entries.get('a.jpg').text, 'older');
    assert.equal(trash.entries.get('a (3).jpg').text, 'newer');
  });

  test('a copy that fails keeps the original and leaves no half-written file behind', async () => {
    const trash = new FakeFolder(TRASH_FOLDER, [], { fail: { write: true } });
    const root = new FakeFolder('Pics', [new FakeFile('a.jpg'), trash]);
    const items = await scanFolder(root);
    const result = await executeToss(root, items, 'trash');
    assert.equal(result.moved, 0);
    assert.equal(result.failed.length, 1);
    assert.deepEqual(root.names(), ['a.jpg', TRASH_FOLDER]);
    assert.deepEqual(trash.names(), []);
  });

  test('an unexpected lookup error is a failure, never a free name to write over', async () => {
    const trash = new FakeFolder(TRASH_FOLDER, [new FakeFile('a.jpg', 'older')], { fail: { lookup: 'NotAllowedError' } });
    const root = new FakeFolder('Pics', [new FakeFile('a.jpg', 'newer'), trash]);
    const result = await executeToss(root, await scanFolder(root), 'trash');
    assert.equal(result.failed[0]?.error.name, 'NotAllowedError');
    assert.equal(trash.entries.get('a.jpg').text, 'older');
    assert.deepEqual(root.names(), ['a.jpg', TRASH_FOLDER]);
  });

  test('delete mode removes the file and creates no folder', async () => {
    const root = new FakeFolder('Pics', [new FakeFile('a.jpg'), new FakeFile('b.jpg')]);
    const [a] = await scanFolder(root);
    await executeToss(root, [a], 'delete');
    assert.deepEqual(root.names(), ['b.jpg']);
  });
});
