import api from "./axiosInstance.js";
import fallbackMusic1 from "../assets/thumbnails/thumb-3.jpg";
import fallbackMusic2 from "../assets/thumbnails/thumb-6.jpg";
import fallbackMusic3 from "../assets/thumbnails/thumb-9.jpg";

const FALLBACK_COVERS = [fallbackMusic1, fallbackMusic2, fallbackMusic3];

const pickFallbackCover = (id = "") => {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_COVERS[hash % FALLBACK_COVERS.length];
};

const getArtistInitials = (name = "") => {
  const words = name.replace(/[^a-zA-Z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "GD";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

const normalizeApiBase = () => {
  const base = api.defaults.baseURL || "/api";
  return base.replace(/\/+$/, "");
};

export const getDriveStreamUrl = (fileId) => {
  return `${normalizeApiBase()}/drive/videos/${encodeURIComponent(fileId)}/stream`;
};

export const adaptDriveVideo = (driveVideo) => {
  const streamUrl = getDriveStreamUrl(driveVideo.id);
  const mediaType =
    driveVideo.mediaType ||
    (driveVideo.mimeType?.startsWith("audio/") ? "audio" : "video");
  const isAudio = mediaType === "audio";

  const hasCustomArt = Boolean(driveVideo.thumbnailUrl);
  const thumbnail = hasCustomArt
    ? driveVideo.thumbnailUrl
    : isAudio
      ? pickFallbackCover(driveVideo.id)
      : null;

  const channelName =
    driveVideo.artist || (isAudio ? "Google Drive Music" : "Google Drive");

  return {
    id: `drive-${driveVideo.id}`,
    driveFileId: driveVideo.id,
    source: "drive",
    mediaType,
    title: driveVideo.title || driveVideo.name || "Google Drive Media",
    name: driveVideo.name,
    description:
      driveVideo.description ||
      `Streamed directly from your connected Google Drive folder (${driveVideo.mimeType || mediaType}).`,
    thumbnail,
    isAlbumArt: Boolean(hasCustomArt && driveVideo.isAlbumArt),
    album: driveVideo.album || null,
    genre: driveVideo.genre || (isAudio ? "Music" : "Video"),
    duration: driveVideo.duration || (isAudio ? "Audio" : "Video"),
    views: driveVideo.sizeFormatted || "Drive Media",
    viewsCount: driveVideo.size || 0,
    uploadedAt: driveVideo.uploadedAt || "Google Drive",
    category: driveVideo.genre || (isAudio ? "Music" : "Video"),
    mimeType: driveVideo.mimeType || (isAudio ? "audio/mpeg" : "video/mp4"),
    sizeFormatted: driveVideo.sizeFormatted || "Unknown size",
    resolution: driveVideo.resolution || null,
    browserPlayable: driveVideo.browserPlayable !== false,
    playbackNote: driveVideo.playbackNote || "",
    streamUrl,
    previewUrl: driveVideo.previewUrl,
    aiIndexed: false,
    channel: {
      name: channelName,
      handle: "@googledrive",
      initials: getArtistInitials(channelName),
      color: isAudio ? "bg-rose-600" : "bg-emerald-700",
      verified: true,
      subscribers: driveVideo.album || "Google Drive",
    },
    likes: isAudio ? "Hi-Fi" : "HD",
    chapters: [],
    aiSummary: `${driveVideo.album ? `${driveVideo.album} • ` : ""}${
      driveVideo.mimeType || mediaType
    } • ${driveVideo.sizeFormatted || "Drive media"}${
      driveVideo.resolution ? ` • ${driveVideo.resolution}` : ""
    }`,
  };
};

export const fetchDriveVideos = async ({ page = 1, limit = 12, refresh = false } = {}) => {
  const { data } = await api.get("/drive/videos", {
    params: { page, limit, refresh: refresh ? "true" : undefined },
  });
  return {
    ...data,
    videos: (data.videos || []).map(adaptDriveVideo),
  };
};

export const fetchRandomDriveVideos = async ({ limit = 12, refresh = false } = {}) => {
  const { data } = await api.get("/drive/videos/random", {
    params: { limit, refresh: refresh ? "true" : undefined },
  });
  return {
    ...data,
    videos: (data.videos || []).map(adaptDriveVideo),
  };
};

export const fetchDriveVideoById = async (fileId) => {
  const { data } = await api.get(`/drive/videos/${encodeURIComponent(fileId)}`);
  return adaptDriveVideo(data.video);
};

const prefetchedIds = new Set();

/**
 * Warms the opening ~512KB (~15-30s) chunk in backend RAM before the user clicks Play.
 */
export const prefetchDriveMedia = (fileId) => {
  if (!fileId || prefetchedIds.has(fileId)) return;
  prefetchedIds.add(fileId);
  api.get(`/drive/videos/${encodeURIComponent(fileId)}/prefetch`).catch(() => {
    prefetchedIds.delete(fileId);
  });
};
