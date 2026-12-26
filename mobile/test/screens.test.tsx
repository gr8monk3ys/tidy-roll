import { alert, backPress, library, openSettings, openURL, params, photo, router } from './native-mocks';

import { createElement, type ComponentType } from 'react';
import TestRenderer, { act, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import HomeScreen from '@/app/(tabs)/index';
import StatsScreen from '@/app/(tabs)/stats';
import AlbumsScreen from '@/app/albums';
import SessionScreen from '@/app/session';
import SummaryScreen from '@/app/summary';
import { monthKeyFromDate } from '@/src/lib/dates';
import { useAppStore } from '@/src/store/appStore';
import { useSessionStore } from '@/src/store/sessionStore';

let screen: ReactTestRenderer;

const settle = () => act(async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); });

async function open(Screen: ComponentType, routeParams: Record<string, string> = {}) {
  params.current = routeParams;
  await act(async () => { screen = TestRenderer.create(createElement(Screen)); });
  await settle();
}

const text = (node: ReactTestInstance = screen.root): string =>
  node.children
    .map((child) => (typeof child === 'string' ? child : text(child)))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

const isType = (name: string) => (node: ReactTestInstance) => (node.type as unknown) === name;
const buttons = (label: string) =>
  screen.root.findAll(isType('Pressable')).filter((node) => node.props.accessibilityLabel === label || text(node) === label);

async function press(label: string) {
  const [button] = buttons(label);
  if (!button) throw new Error(`no "${label}" button in: ${text()}`);
  if (button.props.disabled) throw new Error(`"${label}" is disabled`);
  await act(async () => { await button.props.onPress({ stopPropagation() {} }); });
  await settle();
}

/** Presses a button in the system alert that is showing. */
async function answer(label: string) {
  const options = alert.mock.lastCall?.[2] as { text: string; onPress?: () => void }[];
  await act(async () => { options.find((option) => option.text === label)?.onPress?.(); });
  await settle();
}

/** Follows router.replace('/summary') the way the app would. */
async function openSummary() {
  const target = router.replace.mock.lastCall?.[0] as { pathname: string; params: Record<string, string> };
  expect(target.pathname).toBe('/summary');
  await act(async () => screen.unmount());
  await open(SummaryScreen, target.params);
}

const initialAppState = useAppStore.getState();

beforeEach(() => {
  vi.clearAllMocks();
  useAppStore.setState(initialAppState, true);
  useSessionStore.setState({ summaries: {} });
  const now = Date.now();
  Object.assign(library, {
    os: 'ios', granted: true, canAskAgain: true, albums: [], removedFromAlbum: [],
    assets: ['p1', 'p2', 'p3', 'p4'].map((id, i) => photo(id, { creationTime: now - i })),
  });
});

afterEach(() => act(async () => screen.unmount()));

describe('session', () => {
  it('deletes only what is confirmed, after rescuing one on the summary', async () => {
    await open(SessionScreen, { mode: 'recents' });
    await press('Delete');
    await press('Delete');
    await press('Keep');
    await press('Delete');
    await openSummary();
    expect(library.assets).toHaveLength(4);

    await press('Keep p2.jpg');
    await press('Delete 2');
    await answer('Delete');

    expect(library.assets.map((a) => a.id)).toEqual(['p2', 'p3']);
    expect(useAppStore.getState().stats).toMatchObject({ reviewed: 4, kept: 2, deleted: 2, bytesReclaimed: 2000 });
  });

  it('lists every staged photo on the summary', async () => {
    library.assets = Array.from({ length: 30 }, (_, i) => photo(`n${i}`, { creationTime: 1000 - i }));
    await open(SessionScreen, { mode: 'recents' });
    for (let i = 0; i < 30; i++) await press('Delete');
    await openSummary();
    for (let i = 0; i < 30; i++) expect(buttons(`Keep n${i}.jpg`)).toHaveLength(1);
  });

  it('undoing a bookmark takes the photo out of Bookmarks, unless it was there before', async () => {
    await open(SessionScreen, { mode: 'recents' });
    await press('Bookmark');
    expect(useAppStore.getState().bookmarks.map((b) => b.id)).toEqual(['p1']);
    await press('Undo');
    expect(useAppStore.getState().bookmarks).toEqual([]);

    await press('Bookmark');
    await act(async () => screen.unmount());
    useAppStore.setState({ progressByScope: {} });
    await open(SessionScreen, { mode: 'recents' });
    await press('Bookmark');
    await press('Undo');
    expect(useAppStore.getState().bookmarks.map((b) => b.id)).toEqual(['p1']);
  });

  it("Android's back button takes staged deletes to the summary", async () => {
    library.os = 'android';
    await open(SessionScreen, { mode: 'recents' });
    await press('Delete');
    await act(async () => { backPress.handler?.(); });
    await openSummary();
    expect(buttons('Keep p1.jpg')).toHaveLength(1);
  });

  it('never removes from an album on Android, where that would delete the file', async () => {
    library.os = 'android';
    await open(SessionScreen, { mode: 'album', albumId: 'x', albumTitle: 'X', albumAction: 'remove' });
    expect(buttons('Remove')).toHaveLength(0);
    expect(buttons('Delete')).toHaveLength(1);
  });
});

describe('albums', () => {
  beforeEach(() => {
    library.albums = [{ id: 'trip', title: 'Trip', type: 'album', assetCount: 4 }];
  });

  it('asks what a left swipe means on iOS, and removing keeps the photos', async () => {
    await open(AlbumsScreen);
    await press('Trip 4 items Start');
    await answer('Remove from album');
    const target = router.push.mock.lastCall?.[0] as { params: Record<string, string> };
    await act(async () => screen.unmount());
    await open(SessionScreen, target.params);
    await press('Remove');
    await press('Finish');
    await openSummary();
    await press('Remove 1');
    await answer('Remove');
    expect(library.removedFromAlbum).toEqual(['p1']);
    expect(library.assets).toHaveLength(4);
  });

  it('goes straight to a delete session on Android', async () => {
    library.os = 'android';
    await open(AlbumsScreen);
    await press('Trip 4 items Start');
    expect(alert).not.toHaveBeenCalled();
    expect(router.push.mock.lastCall?.[0]).toMatchObject({ params: { albumAction: 'delete' } });
  });

  it('opens Settings once the system stops asking for access', async () => {
    Object.assign(library, { granted: false, canAskAgain: false });
    await open(AlbumsScreen);
    await press('Enable in Settings');
    expect(openSettings).toHaveBeenCalled();
  });
});

describe('home', () => {
  it('shows a cleaned month as done after its deletes', async () => {
    const monthKey = monthKeyFromDate(new Date());
    library.assets = library.assets.map((a) => ({ ...a, creationTime: Date.now() }));
    await open(SessionScreen, { mode: 'month', monthKey });
    await press('Delete');
    for (let i = 0; i < 3; i++) await press('Keep');
    await openSummary();
    await press('Delete 1');
    await answer('Delete');
    await act(async () => screen.unmount());
    await open(HomeScreen);
    expect(text()).toContain('3 / 3');
    expect(text()).toContain('Revisit');
  });

  it('counts videos in the months once they are included', async () => {
    library.assets = [photo('p'), photo('v', { mediaType: 'video' })];
    await open(HomeScreen);
    expect(text()).toContain('0 / 1');
    await act(async () => useAppStore.getState().setSettings({ includeVideos: true }));
    await settle();
    expect(text()).toContain('0 / 2');
  });

  it('says so when the library is empty instead of indexing forever', async () => {
    library.assets = [];
    await open(HomeScreen);
    expect(text()).toContain('No photos yet');
    expect(text()).not.toContain('Indexing');
  });
});

describe('stats & settings', () => {
  it('links to the privacy policy, terms and support, and scrolls to them', async () => {
    await open(StatsScreen);
    for (const label of ['Privacy policy', 'Terms', 'Support']) await press(label);
    expect(openURL.mock.calls.map(([url]) => new URL(url as string).pathname)).toEqual(['/privacy', '/terms', '/support']);
    expect(screen.root.findAll(isType('ScrollView'))).toHaveLength(1);
  });
});
