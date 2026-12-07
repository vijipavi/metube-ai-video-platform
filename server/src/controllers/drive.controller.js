import asyncHandler from "../utils/asyncHandler.js";
import {
  getDriveVideoMetadata,
  getRandomFolderVideos,
  listFolderVideos,
  openDriveVideoStream,
  prefetchDriveMediaHead,
  setCachedHeadChunk,
} from "../services/googleDrive.service.js";
import { enrichMediaWithSongArtwork } from "../services/songArtwork.service.js";

const getHeader = (headers, name) => {
  if (!headers) return undefined;
  if (typeof headers.get === "function") {
    return headers.get(name) || undefined;
  }
  return headers[name] || headers[name.toLowerCase()] || undefined;
};

/**
 * GET /api/drive/videos
 * Lists available videos/audio in the configured Google Drive folder with pagination.
 */
export const getDriveVideos = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
  const forceRefresh = req.query.refresh === "true";

  const { videos, cached, fetchedAt } = await listFolderVideos({ forceRefresh });

  const total = videos.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const start = (page - 1) * limit;
  const paginated = await enrichMediaWithSongArtwork(videos.slice(start, start + limit));

  res.status(200).json({
    success: true,
    videos: paginated,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
    cached,
    fetchedAt,
  });
});

/**
 * GET /api/drive/videos/random
 * Returns a randomly shuffled selection of Drive media without duplicates.
 */
export const getRandomDriveVideos = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 24);
  const forceRefresh = req.query.refresh === "true";

  const result = await getRandomFolderVideos({ limit, forceRefresh });

  res.status(200).json({
    success: true,
    videos: result.videos,
    totalAvailable: result.totalAvailable,
    cached: result.cached,
    fetchedAt: result.fetchedAt,
  });
});

/**
 * GET /api/drive/videos/:fileId
 * Returns metadata and playback readiness for a single Google Drive item.
 */
export const getDriveVideoById = asyncHandler(async (req, res) => {
  const video = await getDriveVideoMetadata(req.params.fileId);

  res.status(200).json({
    success: true,
    video,
  });
});

/**
 * GET /api/drive/videos/:fileId/prefetch
 * Pre-buffers the opening 512KB (~15-30s) chunk into RAM so playback begins instantly on click.
 */
export const prefetchDriveVideo = asyncHandler(async (req, res) => {
  const result = await prefetchDriveMediaHead(req.params.fileId);

  res.status(200).json({
    success: true,
    ...result,
  });
});

/**
 * GET /api/drive/videos/:fileId/stream
 * Serves instant RAM-buffered head chunks or progressive 512KB Google Drive streams.
 */
export const streamDriveVideo = asyncHandler(async (req, res) => {
  const rangeHeader = req.headers.range;
  const { video, status, headers, buffer, stream, cacheHeadOnEnd } =
    await openDriveVideoStream(req.params.fileId, rangeHeader);

  const contentType = getHeader(headers, "content-type") || video.mimeType || "audio/mpeg";
  const contentLength = getHeader(headers, "content-length");
  const contentRange = getHeader(headers, "content-range");

  const responseHeaders = {
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
  };

  if (contentLength) {
    responseHeaders["Content-Length"] = contentLength;
  }
  if (contentRange) {
    responseHeaders["Content-Range"] = contentRange;
  }

  res.status(status).set(responseHeaders);
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  // Fast path: head chunk was already pre-buffered in RAM
  if (buffer) {
    res.end(buffer);
    return;
  }

  const headChunks = cacheHeadOnEnd ? [] : null;
  let aborted = false;

  if (headChunks) {
    stream.on("data", (chunk) => {
      headChunks.push(chunk);
    });
    stream.on("end", () => {
      if (!aborted && headChunks.length) {
        setCachedHeadChunk(video.id, {
          buffer: Buffer.concat(headChunks),
          contentType,
          totalSize: video.size || 0,
        });
      }
    });
  }

  req.on("close", () => {
    aborted = true;
    if (typeof stream.destroy === "function") {
      stream.destroy();
    }
  });

  stream.on("error", () => {
    if (!res.headersSent) {
      res.status(502).end();
    } else {
      res.end();
    }
  });

  stream.pipe(res);
});
