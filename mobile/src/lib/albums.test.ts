import { describe, expect, it } from 'vitest';

import { albumActions } from './albums';

describe('albumActions', () => {
  it('offers removing from an ordinary iOS album', () => {
    expect(albumActions('ios', 'album')).toEqual(['remove', 'delete']);
  });

  it('never offers it on Android, where removing deletes the file', () => {
    expect(albumActions('android', 'album')).toEqual(['delete']);
    expect(albumActions('android')).toEqual(['delete']);
  });

  it('never offers it for iOS smart albums, which cannot change', () => {
    expect(albumActions('ios', 'smartAlbum')).toEqual(['delete']);
  });
});
