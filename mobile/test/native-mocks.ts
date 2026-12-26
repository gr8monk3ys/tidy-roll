/**
 * Node stand-ins for the native modules, so screens can be rendered and driven
 * in Vitest. Import this file first. `library` is the fake photo library.
 */
import { vi } from 'vitest';

type FakeAsset = {
  id: string;
  uri: string;
  filename: string;
  mediaType: 'photo' | 'video';
  creationTime: number;
  duration: number;
};

export const library = {
  os: 'ios' as 'ios' | 'android',
  assets: [] as FakeAsset[],
  albums: [] as { id: string; title: string; type?: string; assetCount: number }[],
  removedFromAlbum: [] as string[],
  canAskAgain: true,
  granted: true,
};

export const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn() };
export const params: { current: Record<string, string> } = { current: {} };
export const openURL = vi.fn();
export const openSettings = vi.fn();
export const alert = vi.fn();
export const backPress: { handler: (() => boolean) | null } = { handler: null };

export function photo(id: string, over: Partial<FakeAsset> = {}): FakeAsset {
  return { id, uri: `ph://${id}`, filename: `${id}.jpg`, mediaType: 'photo', creationTime: Date.now(), duration: 0, ...over };
}

vi.stubGlobal('__DEV__', false);
vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

vi.mock('react-native', async () => {
  const { createElement, Fragment } = await import('react');
  const FlatList = ({ data, renderItem, ListEmptyComponent }: {
    data: { id: string }[];
    renderItem: (row: { item: { id: string } }) => React.ReactNode;
    ListEmptyComponent?: React.ReactNode;
  }) =>
    data.length ? data.map((item) => createElement(Fragment, { key: item.id }, renderItem({ item }))) : (ListEmptyComponent ?? null);
  return {
    ActivityIndicator: 'ActivityIndicator',
    FlatList,
    Pressable: 'Pressable',
    ScrollView: 'ScrollView',
    Switch: 'Switch',
    Text: 'Text',
    View: 'View',
    StyleSheet: { create: <T,>(styles: T) => styles },
    Alert: { alert },
    AppState: { addEventListener: () => ({ remove() {} }) },
    BackHandler: {
      addEventListener: (_name: string, handler: () => boolean) => {
        backPress.handler = handler;
        return { remove() { backPress.handler = null; } };
      },
    },
    Linking: { openURL, openSettings },
    Platform: { get OS() { return library.os; } },
    Share: { share: vi.fn() },
  };
});
vi.mock('react-native-safe-area-context', () => ({ SafeAreaView: 'SafeAreaView' }));
vi.mock('expo-router', async () => {
  const { useEffect } = await import('react');
  return {
    useRouter: () => router,
    useLocalSearchParams: () => ({ ...params.current }),
    useFocusEffect: (effect: () => void | (() => void)) => useEffect(effect, [effect]),
  };
});
vi.mock('expo-image', () => ({ Image: Object.assign(() => null, { prefetch: async () => true }) }));
vi.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));
vi.mock('expo-haptics', () => ({
  impactAsync: async () => {},
  notificationAsync: async () => {},
  ImpactFeedbackStyle: { Medium: 'medium' },
  NotificationFeedbackType: { Warning: 'warning' },
}));
vi.mock('expo-sharing', () => ({ isAvailableAsync: async () => true, shareAsync: async () => {} }));
vi.mock('expo-store-review', () => ({ hasAction: async () => false }));
vi.mock('expo-constants', () => ({ default: { expoConfig: { version: '1.0.0' } } }));
vi.mock('expo-file-system', () => ({ File: class { size = 1000; } }));
vi.mock('@react-native-community/datetimepicker', () => ({ default: 'DateTimePicker' }));
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
}));
vi.mock('@/src/components/SwipeCard', () => ({ SwipeCard: 'SwipeCard' }));

vi.mock('expo-media-library/legacy', () => {
  const permission = async () => ({ status: 'x', granted: library.granted, canAskAgain: library.canAskAgain, accessPrivileges: 'all' });
  return {
    MediaType: { photo: 'photo', video: 'video' },
    getPermissionsAsync: permission,
    requestPermissionsAsync: permission,
    getAlbumsAsync: async () => [...library.albums],
    getAssetInfoAsync: async (id: string) => {
      const asset = library.assets.find((a) => a.id === id);
      return asset ? { ...asset, localUri: `file:///${id}` } : null;
    },
    getAssetsAsync: async (options: {
      first: number;
      after?: string;
      createdAfter?: Date;
      createdBefore?: Date;
      mediaType: string[];
      sortBy: [string, boolean][];
    }) => {
      const ascending = options.sortBy[0]?.[1] ? 1 : -1;
      const all = library.assets
        .filter((a) => options.mediaType.includes(a.mediaType))
        .filter((a) => !options.createdAfter || a.creationTime >= options.createdAfter.getTime())
        .filter((a) => !options.createdBefore || a.creationTime < options.createdBefore.getTime())
        .sort((a, b) => ascending * (a.creationTime - b.creationTime));
      const start = options.after ? all.findIndex((a) => a.id === options.after) + 1 : 0;
      const assets = all.slice(start, start + options.first);
      return {
        assets,
        totalCount: all.length,
        endCursor: assets.at(-1)?.id,
        hasNextPage: start + assets.length < all.length,
      };
    },
    deleteAssetsAsync: async (ids: string[]) => {
      library.assets = library.assets.filter((a) => !ids.includes(a.id));
      return true;
    },
    removeAssetsFromAlbumAsync: async (ids: string[]) => {
      library.removedFromAlbum.push(...ids);
      return true;
    },
  };
});
