const artworkCache = new Map();

const NOISE_PATTERNS = [
  /masstamilan\.[a-z]+/gi,
  /masstamilan/gi,
  /starmusiq\.[a-z]+/gi,
  /isaimini\.[a-z]+/gi,
  /\b(128|192|256|320)\s*kbps\b/gi,
  /\(\d+\)/g,
  /\[[^\]]*\]/g,
];

/**
 * Strips file extensions, download-site tags, and separators into a clean song title.
 */
export const cleanSongTitle = (rawName = "") => {
  let cleaned = rawName.replace(/\.[a-z0-9]{2,5}$/i, "");
  for (const pattern of NOISE_PATTERNS) {
    cleaned = cleaned.replace(pattern, " ");
  }
  cleaned = cleaned.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  return cleaned || rawName;
};

const formatMillis = (msValue) => {
  const ms = Number(msValue);
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

/**
 * Looks up official album artwork, artist, album, genre, and duration for an audio track
 * via the public iTunes Search API, caching results in memory by normalized title.
 */
export const lookupSongMetadata = async (rawName) => {
  const cleanTitle = cleanSongTitle(rawName);
  const cacheKey = cleanTitle.toLowerCase();

  if (artworkCache.has(cacheKey)) {
    return artworkCache.get(cacheKey);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const query = `${cleanTitle} tamil`;
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
      query
    )}&media=music&limit=1`;

    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`iTunes lookup HTTP ${response.status}`);
    }

    const data = await response.json();
    let hit = data?.results?.[0];

    // Retry without "tamil" qualifier if no match was found
    if (!hit) {
      const fallbackUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(
        cleanTitle
      )}&media=music&limit=1`;
      const fallbackRes = await fetch(fallbackUrl, { signal: controller.signal });
      if (fallbackRes.ok) {
        const fallbackData = await fallbackRes.json();
        hit = fallbackData?.results?.[0] || null;
      }
    }

    const result = hit
      ? {
          title: hit.trackName || cleanTitle,
          artist: hit.artistName || "Google Drive Audio",
          album: hit.collectionName || null,
          genre: hit.primaryGenreName || "Music",
          artworkUrl: hit.artworkUrl100
            ? hit.artworkUrl100.replace("100x100bb", "600x600bb")
            : null,
          duration: formatMillis(hit.trackTimeMillis),
        }
      : {
          title: cleanTitle,
          artist: "Google Drive Audio",
          album: null,
          genre: "Music",
          artworkUrl: null,
          duration: null,
        };

    artworkCache.set(cacheKey, result);
    return result;
  } catch {
    const fallback = {
      title: cleanTitle,
      artist: "Google Drive Audio",
      album: null,
      genre: "Music",
      artworkUrl: null,
      duration: null,
    };
    artworkCache.set(cacheKey, fallback);
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Enriches an array of formatted Drive media items with song artwork & artist metadata
 * in parallel for audio tracks.
 */
export const enrichMediaWithSongArtwork = async (items = []) => {
  return Promise.all(
    items.map(async (item) => {
      if (item.mediaType !== "audio") {
        return item;
      }

      const song = await lookupSongMetadata(item.name || item.title);
      return {
        ...item,
        title: song.title || item.title,
        artist: song.artist,
        album: song.album,
        genre: song.genre,
        thumbnailUrl: item.thumbnailUrl || song.artworkUrl,
        isAlbumArt: Boolean(!item.thumbnailUrl && song.artworkUrl),
        duration:
          item.duration && item.duration !== "Audio"
            ? item.duration
            : song.duration || "Audio",
        description: song.album
          ? `${song.title} by ${song.artist} • Album: ${song.album}`
          : `${song.title} by ${song.artist}`,
      };
    })
  );
};


