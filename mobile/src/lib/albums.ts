export type AlbumAction = 'remove' | 'delete';

/**
 * What a left swipe can mean in an album. Android albums are folders, and
 * expo-media-library's removeAssetsFromAlbumAsync deletes the files there, so
 * "remove" would destroy photos the app promises to keep. iOS smart albums
 * (Screenshots, Videos, ...) are computed and can't have items removed.
 */
export function albumActions(os: string, albumType?: string): AlbumAction[] {
  return os === 'ios' && albumType !== 'smartAlbum' ? ['remove', 'delete'] : ['delete'];
}
