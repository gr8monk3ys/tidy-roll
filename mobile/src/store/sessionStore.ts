import { create } from 'zustand';

import { unstageAsset } from '@/src/lib/deleteFlow';

export type Decision = 'keep' | 'delete' | 'bookmark';

export type SessionAsset = {
  id: string;
  uri: string;
  filename: string;
  mediaType: string;
  width: number;
  height: number;
  creationTime: number;
  modificationTime: number;
  duration: number;
};

export type CommitAction =
  | { type: 'deleteAssets' }
  | { type: 'removeFromAlbum'; albumId: string; albumTitle: string };

export type SessionSummary = {
  sessionId: string;
  title: string;
  scopeKey: string;
  reviewed: number;
  kept: number;
  deleted: number;
  bookmarked: number;
  deletedAssets: SessionAsset[];
  commit: CommitAction;
  /** Reviewed asset ids in order, for paged scopes (see `lastStaying`). */
  reviewedIds: string[];
  /** The paging cursor this session started from. */
  startAfter?: string;
};

type SessionStore = {
  summaries: Record<string, SessionSummary>;
  setSummary: (summary: SessionSummary) => void;
  /** Rescues a staged asset: it stays in the library and counts as kept. */
  keepAsset: (sessionId: string, assetId: string) => void;
  clearSummary: (sessionId: string) => void;
};

export const useSessionStore = create<SessionStore>((set) => ({
  summaries: {},
  setSummary: (summary) =>
    set((state) => ({ summaries: { ...state.summaries, [summary.sessionId]: summary } })),
  keepAsset: (sessionId, assetId) =>
    set((state) => {
      const summary = state.summaries[sessionId];
      if (!summary?.deletedAssets.some((a) => a.id === assetId)) return state;
      const deletedAssets = unstageAsset(summary.deletedAssets, assetId);
      const next = { ...summary, deletedAssets, deleted: deletedAssets.length, kept: summary.kept + 1 };
      return { summaries: { ...state.summaries, [sessionId]: next } };
    }),
  clearSummary: (sessionId) =>
    set((state) => {
      const next = { ...state.summaries };
      delete next[sessionId];
      return { summaries: next };
    }),
}));
