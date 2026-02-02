/**
 * Piped API – public, no API key, no backend.
 * Resolves YouTube video IDs to direct stream URLs for download.
 * @see https://docs.piped.video/docs/api-documentation/
 */

const PIPED_BASE = 'https://pipedapi.kavin.rocks';

/**
 * Extract video ID from YouTube URL.
 * Supports: youtube.com/watch?v=ID, youtu.be/ID, m.youtube.com/watch?v=ID
 */
export function extractVideoId(url) {
  if (!url || typeof url !== 'string') return null;
  const match =
    url.match(/[?&]v=([a-zA-Z0-9_-]{11})/) ||
    url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

/**
 * Fetch stream info from Piped. Returns title, thumbnail, and best combined stream URL.
 */
export async function getStreamUrl(videoId) {
  const res = await fetch(`${PIPED_BASE}/streams/${videoId}`);
  if (!res.ok) throw new Error(`Piped API error: ${res.status}`);

  const data = await res.json();

  // Prefer combined video+audio (videoOnly: false), then highest quality
  const videoStreams = data.videoStreams || [];
  const combined = videoStreams.filter((s) => !s.videoOnly);
  const best = combined.length > 0 ? combined[combined.length - 1] : videoStreams[videoStreams.length - 1];

  if (!best?.url) {
    throw new Error('No stream URL available');
  }

  return {
    url: best.url,
    title: data.title || videoId,
    thumbnailUrl: data.thumbnailUrl,
    duration: data.duration || 0,
  };
}
