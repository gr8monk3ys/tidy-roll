import { File } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library/legacy';
import { Linking } from 'react-native';

// Never audio: the manifest doesn't declare it, and a photo app shouldn't ask.
const MEDIA: MediaLibrary.GranularPermission[] = ['photo', 'video'];

export type MediaPermission = {
  status: MediaLibrary.PermissionStatus;
  granted: boolean;
  canAskAgain: boolean;
  accessPrivileges?: 'all' | 'limited' | 'none';
};

export async function getMediaPermission(): Promise<MediaPermission> {
  const res = await MediaLibrary.getPermissionsAsync(false, MEDIA);
  return {
    status: res.status,
    granted: res.granted,
    canAskAgain: res.canAskAgain,
    accessPrivileges: res.accessPrivileges,
  };
}

async function requestMediaPermission(): Promise<MediaPermission> {
  const res = await MediaLibrary.requestPermissionsAsync(false, MEDIA);
  return {
    status: res.status,
    granted: res.granted,
    canAskAgain: res.canAskAgain,
    accessPrivileges: res.accessPrivileges,
  };
}

/** Asks for access, or opens Settings once the system won't show its prompt again. */
export async function askForMediaPermission(current: MediaPermission): Promise<MediaPermission> {
  if (current.canAskAgain) return requestMediaPermission();
  await Linking.openSettings();
  return current;
}

export async function presentLimitedLibraryPickerIfAvailable(): Promise<void> {
  try {
    await MediaLibrary.presentPermissionsPickerAsync();
  } catch {
    // no-op
  }
}

export async function fetchOldestAsset(mediaType: MediaLibrary.MediaTypeValue[]): Promise<MediaLibrary.Asset | null> {
  const page = await MediaLibrary.getAssetsAsync({
    first: 1,
    sortBy: [['creationTime', true]],
    mediaType,
  });
  return page.assets[0] ?? null;
}

/**
 * On-disk size of a library asset in bytes, or null when it can't be measured
 * (e.g. an iCloud-only original that isn't downloaded). Never hits the network.
 */
export async function getAssetFileSize(assetId: string): Promise<number | null> {
  const info = await MediaLibrary.getAssetInfoAsync(assetId, { shouldDownloadFromNetwork: false });
  // Android leaves localUri out for videos, but its uri is already a file.
  const uri = info.localUri ?? (info.uri.startsWith('file://') ? info.uri : null);
  if (!uri) return null;
  const size = new File(uri).size;
  return size > 0 ? size : null;
}

/** Whether the asset is still in the photo library. */
export async function assetExists(assetId: string): Promise<boolean> {
  const info = await MediaLibrary.getAssetInfoAsync(assetId, { shouldDownloadFromNetwork: false });
  return info != null;
}
