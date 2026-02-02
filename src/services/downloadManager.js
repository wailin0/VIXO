/**
 * Download manager: queue, progress, store with expo-file-system.
 * Uses Piped API (no backend) to resolve YouTube video IDs to stream URLs.
 * Metadata stored in SQLite (offline DB).
 */

import * as FileSystem from 'expo-file-system';
import { addDownloadItem, getDownloadList, removeDownloadItem } from './offlineDb';
import { getStreamUrl } from './pipedApi';

const DOWNLOADS_DIR = `${FileSystem.documentDirectory}downloads/`;

const listeners = new Set();
const activeDownloads = new Map();

function notifyListeners() {
  listeners.forEach((cb) => cb());
}

export function subscribeToDownloads(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export async function ensureDownloadsDir() {
  const info = await FileSystem.getInfoAsync(DOWNLOADS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(DOWNLOADS_DIR, { intermediates: true });
  }
  return DOWNLOADS_DIR;
}

export async function getDownloads() {
  const stored = await getDownloadList();
  const merged = stored.map((item) => {
    const active = activeDownloads.get(item.id);
    return active ? { ...item, ...active } : item;
  });
  const activeOnly = [...activeDownloads.values()].filter(
    (a) => !stored.some((s) => s.id === a.id)
  );
  return [...activeOnly, ...merged];
}

/**
 * Download from YouTube video ID (uses Piped API – no backend).
 */
export async function startDownloadFromVideoId(videoId, title) {
  const streamInfo = await getStreamUrl(videoId);
  return startDownload(videoId, title || streamInfo.title, streamInfo.url, {
    thumbnail: streamInfo.thumbnailUrl,
    duration: streamInfo.duration,
  });
}

/**
 * Start download with direct media URL.
 * @param {string} videoId - e.g. YouTube video ID
 * @param {string} title - display title
 * @param {string} mediaUrl - direct URL to video file
 * @param {object} meta - optional { thumbnail, duration }
 */
export async function startDownload(videoId, title, mediaUrl, meta = {}) {
  await ensureDownloadsDir();
  const filename = `${videoId}.mp4`;
  const path = `${DOWNLOADS_DIR}${filename}`;

  const item = {
    id: videoId,
    title: title || videoId,
    path,
    thumbnail: meta.thumbnail,
    duration: meta.duration || 0,
    size: 0,
    progress: 0,
    status: 'downloading',
  };

  activeDownloads.set(videoId, item);
  await addDownloadItem(item);
  notifyListeners();

  const downloadResumable = FileSystem.createDownloadResumable(
    mediaUrl,
    path,
    {},
    (progress) => {
      const pct = progress.totalBytesWritten / progress.totalBytesExpectedToWrite;
      item.progress = pct;
      item.status = 'downloading';
      notifyListeners();
    }
  );

  try {
    const result = await downloadResumable.downloadAsync();
    if (result?.uri) {
      const info = await FileSystem.getInfoAsync(result.uri, { size: true });
      item.size = info.size ?? 0;
      item.progress = 1;
      item.status = 'completed';
      activeDownloads.delete(videoId);
      await addDownloadItem(item);
      notifyListeners();
      return { success: true, path: result.uri };
    }
  } catch (err) {
    item.status = 'error';
    item.error = err?.message ?? 'Download failed';
    activeDownloads.delete(videoId);
    await addDownloadItem(item);
    notifyListeners();
    return { success: false, error: item.error };
  }

  return { success: false, error: 'Download failed' };
}

export async function deleteDownload(id) {
  const list = await getDownloadList();
  const item = list.find((x) => x.id === id);
  if (item?.path) {
    try {
      const info = await FileSystem.getInfoAsync(item.path);
      if (info.exists) await FileSystem.deleteAsync(item.path);
    } catch (_) {}
  }
  await removeDownloadItem(id);
  notifyListeners();
}

export function getPlaybackUri(path) {
  if (!path) return null;
  return path.startsWith('file://') ? path : `file://${path}`;
}
