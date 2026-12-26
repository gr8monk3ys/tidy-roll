// What the app stores check first: names, limits, permissions and the pages the app links to.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { LINKS } from '../mobile/src/lib/links.ts';

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), 'utf8');
const { expo } = JSON.parse(await read('mobile/app.json'));
const pluginOptions = (name) => expo.plugins.find((plugin) => plugin[0] === name)[1];
const section = (markdown, heading) =>
  markdown.match(new RegExp(`^## ${heading}.*\\n([\\s\\S]*?)(?=\\n## |$(?![\\s\\S]))`, 'm'))[1].trim();
const pngSize = async (file) => {
  const png = await readFile(new URL(`../${file}`, import.meta.url));
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};

describe('store kit', () => {
  test('listing texts fit the store limits and use the app name', async () => {
    const apple = await read('mobile/store/app-store-metadata.md');
    const play = await read('mobile/store/google-play-metadata.md');
    assert.equal(section(apple, 'App Name'), expo.name);
    assert.equal(section(play, 'App name'), expo.name);
    assert.ok(section(apple, 'Subtitle').length <= 30);
    assert.ok(section(apple, 'Keywords').length <= 100);
    assert.ok(section(apple, 'Promotional Text').length <= 170);
    assert.ok(section(play, 'Short description').length <= 80);
    assert.ok(section(play, 'Full description').length <= 4000);
  });

  test('the app asks for photos and videos, and nothing else', () => {
    const media = pluginOptions('expo-media-library');
    assert.deepEqual(media.granularPermissions, ['photo', 'video']);
    assert.equal(media.savePhotosPermission, false, 'the app never saves photos');
    assert.match(media.photosPermission, /swipe to keep, delete or bookmark/);
    // Without this, reading a photo's size or sharing it fails on Android 10+.
    assert.equal(media.isAccessMediaLocationEnabled, true);
    assert.ok(expo.android.blockedPermissions.includes('android.permission.SYSTEM_ALERT_WINDOW'));
  });

  test('ids and versions are set', () => {
    assert.match(expo.version, /^\d+\.\d+\.\d+$/);
    assert.equal(expo.ios.bundleIdentifier, 'com.tidyroll.app');
    assert.equal(expo.android.package, 'com.tidyroll.app');
    assert.equal(expo.ios.config.usesNonExemptEncryption, false);
  });

  test('artwork has the sizes the stores require', async () => {
    assert.deepEqual(await pngSize('mobile/assets/images/icon.png'), [1024, 1024]);
    assert.deepEqual(await pngSize('assets/icon-512.png'), [512, 512]);
    assert.deepEqual(await pngSize('assets/promo/play-feature-1024x500.png'), [1024, 500]);
    for (const shot of ['01-home', '02-deck', '03-summary', '04-done']) {
      assert.deepEqual(await pngSize(`assets/screenshots/${shot}.png`), [1280, 800]);
    }
  });

  test('every page the app links to exists on the site', async () => {
    for (const link of Object.values(LINKS)) {
      await assert.doesNotReject(access(new URL(`../site/app${new URL(link).pathname}/page.tsx`, import.meta.url)), link);
    }
  });
});
