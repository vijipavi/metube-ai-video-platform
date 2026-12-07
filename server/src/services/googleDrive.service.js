import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { google } from "googleapis";
import ApiError from "../utils/ApiError.js";
import {
  cleanSongTitle,
  enrichMediaWithSongArtwork,
} from "./songArtwork.service.js";

const FILE_ID_REGEX = /^[a-zA-Z0-9_-]{10,128}$/;

// 384 KB head chunk (~12-24s MP3 audio) + 16 KB tail chunk (ID3/duration probe) for instant startup
const STREAM_CHUNK_BYTES = 384 * 1024;
const TAIL_CACHE_BYTES = 16 * 1024;
const MAX_CACHED_HEAD_TRACKS = 24;
const HEAD_CACHE_TTL_MS = 10 * 60 * 1000;

const SUPPORTED_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
  "video/x-matroska",
  "video/x-msvideo",
  "video/mpeg",
  "video/3gpp",
  "video/x-m4v",
]);

const SUPPORTED_AUDIO_MIMES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/aac",
  "audio/flac",
  "audio/webm",
]);

const BROWSER_PLAYABLE_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/x-m4v",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/aac",
  "audio/flac",
  "audio/webm",
]);

const VIDEO_EXT_REGEX = /\.(mp4|webm|ogg|mov|mkv|avi|m4v)$/i;
const AUDIO_EXT_REGEX = /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i;

const MEDIA_FIELDS =
  "nextPageToken, files(id, name, description, mimeType, size, createdTime, modifiedTime, thumbnailLink, webViewLink, parents, trashed, capabilities(canDownload), videoMediaMetadata(width, height, durationMillis))";

// In-memory metadata cache keyed by folderId
const metadataCache = {
  folderId: null,
  videos: [],
  fetchedAt: 0,
};

// Bounded LRU cache storing the first 512KB chunk of recently hovered/played tracks
const headChunkCache = new Map();
const inflightPrefetches = new Map();

const getCachedHeadChunk = (fileId) => {
  const entry = headChunkCache.get(fileId);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > HEAD_CACHE_TTL_MS) {
    headChunkCache.delete(fileId);
    return null;
  }
  // Refresh LRU order
  headChunkCache.delete(fileId);
  headChunkCache.set(fileId, entry);
  return entry;
};

export const setCachedHeadChunk = (
  fileId,
  { buffer, tailBuffer = null, tailStart = null, contentType, totalSize }
) => {
  if (!buffer || !buffer.length) return;
  const existing = headChunkCache.get(fileId);
  if (existing) {
    headChunkCache.delete(fileId);
  }
  while (headChunkCache.size >= MAX_CACHED_HEAD_TRACKS) {
    const oldestKey = headChunkCache.keys().next().value;
    headChunkCache.delete(oldestKey);
  }
  headChunkCache.set(fileId, {
    buffer,
    tailBuffer: tailBuffer || existing?.tailBuffer || null,
    tailStart: tailStart ?? existing?.tailStart ?? null,
    contentType: contentType || existing?.contentType,
    totalSize: totalSize || existing?.totalSize,
    cachedAt: Date.now(),
  });
};

const getConfig = () => {
  const folderId = (process.env.GOOGLE_DRIVE_FOLDER_ID || "").trim();
  const apiKey = (process.env.GOOGLE_DRIVE_API_KEY || "").trim();
  const serviceAccountPath = (process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH || "").trim();
  const cacheTtlSeconds = Number(process.env.DRIVE_CACHE_TTL_SECONDS) || 300;

  if (!folderId || folderId === "your_google_drive_folder_id") {
    throw new ApiError(503, "GOOGLE_DRIVE_FOLDER_ID is not configured on the server.");
  }

  const hasValidApiKey = Boolean(
    apiKey &&
      apiKey !== "your_google_drive_api_key_here" &&
      apiKey !== "your_google_drive_api_key"
  );

  return {
    folderId,
    apiKey: hasValidApiKey ? apiKey : "",
    serviceAccountPath,
    cacheTtlMs: Math.max(10, cacheTtlSeconds) * 1000,
  };
};

/**
 * Builds an authenticated Google Drive v3 client.
 * Prefers Service Account credentials when configured (supports private folders),
 * otherwise falls back to GOOGLE_DRIVE_API_KEY (for link-shared folders).
 */
const getDriveClient = () => {
  const { apiKey, serviceAccountPath } = getConfig();

  if (serviceAccountPath) {
    const resolvedPath = path.resolve(process.cwd(), serviceAccountPath);
    if (!fs.existsSync(resolvedPath)) {
      throw new ApiError(
        500,
        "Configured GOOGLE_SERVICE_ACCOUNT_KEY_PATH file was not found on the server."
      );
    }

    const auth = new google.auth.GoogleAuth({
      keyFile: resolvedPath,
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
    });

    return {
      drive: google.drive({ version: "v3", auth }),
      authMode: "service_account",
    };
  }

  if (!apiKey) {
    throw new ApiError(
      503,
      "Google Drive API key is missing or still set to placeholder in server/.env. Save your real GOOGLE_DRIVE_API_KEY and restart the backend server."
    );
  }

  return {
    drive: google.drive({ version: "v3", auth: apiKey }),
    authMode: "api_key",
  };
};

export const validateDriveFileId = (fileId) => {
  if (!fileId || typeof fileId !== "string" || !FILE_ID_REGEX.test(fileId)) {
    throw new ApiError(400, "Invalid Google Drive file ID format.");
  }
  return fileId;
};

const detectMediaType = (file) => {
  const mime = (file?.mimeType || "").toLowerCase();
  const name = file?.name || "";

  if (SUPPORTED_VIDEO_MIMES.has(mime) || mime.startsWith("video/") || VIDEO_EXT_REGEX.test(name)) {
    return "video";
  }
  if (SUPPORTED_AUDIO_MIMES.has(mime) || mime.startsWith("audio/") || AUDIO_EXT_REGEX.test(name)) {
    return "audio";
  }
  return null;
};

const isValidMediaFile = (file) => {
  if (!file || file.trashed) return false;
  return detectMediaType(file) !== null;
};

const formatDuration = (durationMillis, mediaType) => {
  const ms = Number(durationMillis);
  if (!Number.isFinite(ms) || ms <= 0) {
    return mediaType === "audio" ? "Audio" : "Video";
  }
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${minutes}:${pad(seconds)}`;
};

const formatBytes = (bytesValue) => {
  const bytes = Number(bytesValue);
  if (!Number.isFinite(bytes) || bytes <= 0) return "Unknown size";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let value = bytes;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
};

const formatRelativeTime = (isoDate) => {
  if (!isoDate) return "Google Drive";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Google Drive";

  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;
  const months = Math.floor(diffDays / 30);
  if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? "s" : ""} ago`;
};

const formatDriveMedia = (file) => {
  const mediaType = detectMediaType(file) || "video";
  const width = file.videoMediaMetadata?.width || null;
  const height = file.videoMediaMetadata?.height || null;
  const durationMillis = file.videoMediaMetadata?.durationMillis || null;
  const browserPlayable =
    BROWSER_PLAYABLE_MIMES.has((file.mimeType || "").toLowerCase()) ||
    mediaType === "audio";

  const thumbnailUrl = file.thumbnailLink
    ? file.thumbnailLink.replace(/=s\d+$/, "=s640")
    : null;

  return {
    id: file.id,
    name: file.name,
    title: cleanSongTitle(file.name),
    mediaType,
    description:
      file.description ||
      `Streamed directly from Google Drive (${file.mimeType || mediaType}).`,
    mimeType: file.mimeType,
    size: Number(file.size) || 0,
    sizeFormatted: formatBytes(file.size),
    durationMillis: durationMillis ? Number(durationMillis) : null,
    duration: formatDuration(durationMillis, mediaType),
    resolution: width && height ? `${width}x${height}` : null,
    createdTime: file.createdTime || null,
    modifiedTime: file.modifiedTime || null,
    uploadedAt: formatRelativeTime(file.modifiedTime || file.createdTime),
    thumbnailUrl,
    isAlbumArt: false,
    browserPlayable,
    canDownload: file.capabilities?.canDownload !== false,
    playbackNote: browserPlayable
      ? `Direct HTML5 ${mediaType} streaming supported`
      : "Format may require Google Drive Preview in some browsers",
    streamUrl: `/api/drive/videos/${file.id}/stream`,
    previewUrl: `https://drive.google.com/file/d/${file.id}/preview`,
  };
};

const mapDriveApiError = (error, fallbackMessage) => {
  const status = error?.code || error?.response?.status || error?.status;

  if (error instanceof ApiError) return error;

  if (status === 400) {
    return new ApiError(
      400,
      "Google Drive rejected the API key or request. Verify GOOGLE_DRIVE_API_KEY in server/.env and ensure Google Drive API is enabled."
    );
  }
  if (status === 401 || status === 403) {
    return new ApiError(
      403,
      "Google Drive access denied. Make sure the folder is shared as 'Anyone with the link → Viewer' (or use a Service Account for private folders)."
    );
  }
  if (status === 404) {
    return new ApiError(404, "Requested Google Drive folder or media file was not found.");
  }
  if (status === 429) {
    return new ApiError(429, "Google Drive API rate limit reached. Please try again shortly.");
  }

  return new ApiError(502, fallbackMessage || "Failed to communicate with Google Drive.");
};

const shuffleArray = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Fetches all valid video and audio files inside the configured Google Drive folder
 * using nextPageToken, backed by an in-memory TTL cache.
 */
export const listFolderVideos = async ({ forceRefresh = false } = {}) => {
  const { folderId, cacheTtlMs } = getConfig();
  const now = Date.now();

  if (
    !forceRefresh &&
    metadataCache.folderId === folderId &&
    now - metadataCache.fetchedAt < cacheTtlMs
  ) {
    return {
      videos: metadataCache.videos,
      cached: true,
      fetchedAt: new Date(metadataCache.fetchedAt).toISOString(),
    };
  }

  const { drive } = getDriveClient();
  const collected = [];
  let pageToken = undefined;

  try {
    do {
      const response = await drive.files.list({
        q: `'${folderId}' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'`,
        fields: MEDIA_FIELDS,
        pageSize: 100,
        pageToken,
        orderBy: "modifiedTime desc",
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
      });

      const files = response.data?.files || [];
      for (const file of files) {
        if (isValidMediaFile(file)) {
          collected.push(formatDriveMedia(file));
        }
      }

      pageToken = response.data?.nextPageToken;
    } while (pageToken);

    metadataCache.folderId = folderId;
    metadataCache.videos = collected;
    metadataCache.fetchedAt = Date.now();

    return {
      videos: collected,
      cached: false,
      fetchedAt: new Date(metadataCache.fetchedAt).toISOString(),
    };
  } catch (error) {
    throw mapDriveApiError(error, "Unable to fetch media files from Google Drive folder.");
  }
};

/**
 * Returns randomly shuffled unique media files from the configured Drive folder,
 * enriched with real song artwork and artist metadata for audio tracks.
 */
export const getRandomFolderVideos = async ({ limit = 12, forceRefresh = false } = {}) => {
  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 24);
  const { videos, cached, fetchedAt } = await listFolderVideos({ forceRefresh });

  if (!videos.length) {
    return {
      videos: [],
      totalAvailable: 0,
      cached,
      fetchedAt,
    };
  }

  const selected = shuffleArray(videos).slice(0, safeLimit);
  const enriched = await enrichMediaWithSongArtwork(selected);

  // Non-blocking background warm-up so clicking any displayed song plays immediately
  void warmTracksInBackground(enriched);

  return {
    videos: enriched,
    totalAvailable: videos.length,
    cached,
    fetchedAt,
  };
};

/**
 * Fast folder-membership lookup used by streaming/prefetch (no external artwork lookup delay).
 */
const verifyDriveFileForStream = async (rawFileId) => {
  const fileId = validateDriveFileId(rawFileId);
  const { videos } = await listFolderVideos();
  const match = videos.find((v) => v.id === fileId);

  if (!match) {
    throw new ApiError(
      404,
      "Media file was not found in the configured Google Drive folder."
    );
  }

  if (!match.canDownload) {
    throw new ApiError(403, "This file's Drive permissions restrict direct streaming.");
  }

  return match;
};

/**
 * Fetches metadata for a single file and enriches audio artwork.
 */
export const getDriveVideoMetadata = async (rawFileId) => {
  const match = await verifyDriveFileForStream(rawFileId);
  const [enriched] = await enrichMediaWithSongArtwork([match]);
  return enriched;
};

/**
 * Parses and caps open-ended HTTP Range requests to STREAM_CHUNK_BYTES (512KB)
 * so the browser starts playing the first ~10-20s immediately and loads remaining chunks on demand.
 */
const resolveByteRange = (rangeHeader, totalSize) => {
  if (!totalSize || totalSize <= 0) {
    return rangeHeader ? { range: rangeHeader, start: 0, end: null, isHeadChunk: false } : null;
  }

  if (!rangeHeader) {
    const end = Math.min(STREAM_CHUNK_BYTES - 1, totalSize - 1);
    return {
      range: `bytes=0-${end}`,
      start: 0,
      end,
      isHeadChunk: true,
    };
  }

  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) {
    throw new ApiError(416, "Malformed Range header.");
  }

  let start = match[1] ? Number(match[1]) : 0;
  let end = match[2] ? Number(match[2]) : Math.min(start + STREAM_CHUNK_BYTES - 1, totalSize - 1);

  if (!match[1] && match[2]) {
    // Suffix byte range (e.g. bytes=-500)
    const suffixLength = Number(match[2]);
    start = Math.max(totalSize - suffixLength, 0);
    end = totalSize - 1;
  }

  if (Number.isNaN(start) || Number.isNaN(end) || start >= totalSize || start > end) {
    throw new ApiError(416, "Requested byte range is not satisfiable.");
  }

  // Clamp overly large ranges to 512KB progressive chunks for low-latency startup
  end = Math.min(end, start + STREAM_CHUNK_BYTES - 1, totalSize - 1);

  return {
    range: `bytes=${start}-${end}`,
    start,
    end,
    isHeadChunk: start === 0 && end <= STREAM_CHUNK_BYTES - 1,
  };
};

/**
 * Fetches a media byte range from Google Drive's direct download endpoint as a fallback
 * when API-key `alt=media` hits Google's anonymous quota/rate block.
 */
const fetchUserContentStream = async (fileId, rangeHeader, responseType = "stream") => {
  const url = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(
    fileId
  )}&export=download&confirm=t`;

  const headers = {
    "User-Agent": "Mozilla/5.0",
  };
  if (rangeHeader) {
    headers.Range = rangeHeader;
  }

  const res = await fetch(url, { headers });
  const contentType = res.headers.get("content-type") || "";

  if (!res.ok || contentType.includes("text/html")) {
    const err = new Error(`Google Drive direct download unavailable (${res.status})`);
    err.status = res.status === 403 ? 403 : 502;
    throw err;
  }

  if (responseType === "arraybuffer") {
    const data = await res.arrayBuffer();
    return { status: res.status, headers: res.headers, data };
  }

  return {
    status: res.status,
    headers: res.headers,
    data: Readable.fromWeb(res.body),
  };
};

/**
 * Downloads a small byte range as a Buffer using the active Drive auth mode.
 */
const fetchByteRangeBuffer = async (fileId, range) => {
  const { drive, authMode } = getDriveClient();

  if (authMode === "service_account") {
    const res = await drive.files.get(
      { fileId, alt: "media", supportsAllDrives: true },
      { responseType: "arraybuffer", headers: { Range: range }, retry: false }
    );
    return {
      buffer: Buffer.from(res.data),
      contentType:
        res.headers?.get?.("content-type") || res.headers?.["content-type"],
    };
  }

  try {
    const res = await fetchUserContentStream(fileId, range, "arraybuffer");
    return {
      buffer: Buffer.from(res.data),
      contentType: res.headers?.get?.("content-type") || res.headers?.["content-type"],
    };
  } catch {
    const res = await drive.files.get(
      { fileId, alt: "media", supportsAllDrives: true },
      { responseType: "arraybuffer", headers: { Range: range }, retry: false }
    );
    return {
      buffer: Buffer.from(res.data),
      contentType:
        res.headers?.get?.("content-type") || res.headers?.["content-type"],
    };
  }
};

/**
 * Pre-buffers the opening 384KB (~12-24s) head chunk AND final 16KB tail chunk
 * (used by browsers for MP3 duration/ID3 metadata) into RAM for instant playback.
 */
export const prefetchDriveMediaHead = async (rawFileId) => {
  const video = await verifyDriveFileForStream(rawFileId);
  if (getCachedHeadChunk(video.id)) {
    return { cached: true, fileId: video.id };
  }

  if (inflightPrefetches.has(video.id)) {
    return inflightPrefetches.get(video.id);
  }

  const task = (async () => {
    try {
      const totalSize = video.size || 0;
      const headEnd =
        totalSize > 0
          ? Math.min(STREAM_CHUNK_BYTES - 1, totalSize - 1)
          : STREAM_CHUNK_BYTES - 1;
      const headRange = `bytes=0-${headEnd}`;

      const tailStart =
        totalSize > STREAM_CHUNK_BYTES + TAIL_CACHE_BYTES
          ? totalSize - TAIL_CACHE_BYTES
          : null;
      const tailRange =
        tailStart !== null ? `bytes=${tailStart}-${totalSize - 1}` : null;

      const [headRes, tailRes] = await Promise.all([
        fetchByteRangeBuffer(video.id, headRange),
        tailRange
          ? fetchByteRangeBuffer(video.id, tailRange).catch(() => null)
          : Promise.resolve(null),
      ]);

      const contentType = headRes.contentType || video.mimeType || "audio/mpeg";

      setCachedHeadChunk(video.id, {
        buffer: headRes.buffer,
        tailBuffer: tailRes?.buffer || null,
        tailStart,
        contentType,
        totalSize: totalSize || headRes.buffer.length,
      });

      return { cached: false, fileId: video.id, bytes: headRes.buffer.length };
    } catch (error) {
      throw mapDriveApiError(error, "Unable to pre-buffer media from Google Drive.");
    } finally {
      inflightPrefetches.delete(video.id);
    }
  })();

  inflightPrefetches.set(video.id, task);
  return task;
};

/**
 * Silently warms the head and tail chunks of displayed tracks with bounded concurrency.
 */
const warmTracksInBackground = async (tracks = []) => {
  const queue = tracks.filter((t) => t?.id && !getCachedHeadChunk(t.id));
  const concurrency = 6;

  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length > 0) {
      const next = queue.shift();
      if (!next) break;
      try {
        await prefetchDriveMediaHead(next.id);
      } catch {
        // Non-fatal background warm-up; live streaming still works on demand
      }
    }
  });

  await Promise.all(workers);
};

/**
 * Serves a progressive HTTP Range chunk from RAM cache (if pre-warmed) or directly
 * from Google Drive via live stream (tee-caching the head chunk for instant replay/seek).
 */
export const openDriveVideoStream = async (rawFileId, rangeHeader) => {
  const video = await verifyDriveFileForStream(rawFileId);
  const resolved = resolveByteRange(rangeHeader, video.size);

  if (resolved) {
    // Coalesce with any already-running background warm-up instead of duplicating the Drive download
    if (!getCachedHeadChunk(video.id) && inflightPrefetches.has(video.id)) {
      await inflightPrefetches.get(video.id).catch(() => {});
    }

    const cachedEntry = getCachedHeadChunk(video.id);
    const total = cachedEntry?.totalSize || video.size || 0;

    // Serve opening head chunk immediately from RAM (<2ms)
    if (
      cachedEntry?.buffer &&
      resolved.start < cachedEntry.buffer.length &&
      resolved.end !== null &&
      resolved.end < cachedEntry.buffer.length
    ) {
      const slice = cachedEntry.buffer.subarray(resolved.start, resolved.end + 1);
      return {
        video,
        status: 206,
        buffer: slice,
        headers: {
          "content-type": cachedEntry.contentType || video.mimeType,
          "content-length": String(slice.length),
          "content-range": `bytes ${resolved.start}-${resolved.end}/${total || cachedEntry.buffer.length}`,
        },
      };
    }

    // Serve tail metadata probe (ID3/duration check) immediately from RAM (<2ms)
    if (
      cachedEntry?.tailBuffer &&
      cachedEntry.tailStart !== null &&
      resolved.start >= cachedEntry.tailStart &&
      resolved.end !== null
    ) {
      const relStart = resolved.start - cachedEntry.tailStart;
      const relEnd = Math.min(
        resolved.end - cachedEntry.tailStart,
        cachedEntry.tailBuffer.length - 1
      );
      if (relStart >= 0 && relEnd >= relStart) {
        const slice = cachedEntry.tailBuffer.subarray(relStart, relEnd + 1);
        const absEnd = cachedEntry.tailStart + relEnd;
        return {
          video,
          status: 206,
          buffer: slice,
          headers: {
            "content-type": cachedEntry.contentType || video.mimeType,
            "content-length": String(slice.length),
            "content-range": `bytes ${resolved.start}-${absEnd}/${total}`,
          },
        };
      }
    }
  }

  const { drive, authMode } = getDriveClient();
  const requestHeaders = resolved?.range ? { Range: resolved.range } : {};

  try {
    let driveResponse;

    if (authMode === "service_account") {
      driveResponse = await drive.files.get(
        {
          fileId: video.id,
          alt: "media",
          supportsAllDrives: true,
        },
        {
          responseType: "stream",
          headers: requestHeaders,
          retry: false,
        }
      );
    } else {
      // In API-key mode, use direct usercontent download first (fast ~1s, avoids 8-11s googleapis 403 stalls)
      try {
        driveResponse = await fetchUserContentStream(
          video.id,
          resolved?.range,
          "stream"
        );
      } catch {
        driveResponse = await drive.files.get(
          {
            fileId: video.id,
            alt: "media",
            supportsAllDrives: true,
          },
          {
            responseType: "stream",
            headers: requestHeaders,
            retry: false,
          }
        );
      }
    }

    return {
      video,
      status: driveResponse.status || (resolved ? 206 : 200),
      headers: driveResponse.headers || {},
      stream: driveResponse.data,
      cacheHeadOnEnd: Boolean(resolved?.isHeadChunk),
    };
  } catch (error) {
    if (error?.response?.status === 416) {
      throw new ApiError(416, "Requested byte range is not satisfiable.");
    }
    throw mapDriveApiError(error, "Unable to stream media from Google Drive.");
  }
};
