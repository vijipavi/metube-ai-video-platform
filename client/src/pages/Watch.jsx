import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  Loader2,
  Maximize2,
  MessageSquare,
  Music,
  Pause,
  Play,
  RefreshCw,
  Share2,
  SkipForward,
  Sparkles,
  ThumbsUp,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SAMPLE_COMMENTS, SAMPLE_VIDEOS } from "../data/mockData.js";
import {
  fetchDriveVideoById,
  fetchRandomDriveVideos,
  prefetchDriveMedia,
} from "../api/driveApi.js";
import VideoCard from "../components/video/VideoCard.jsx";

const formatClock = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

function Watch() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const isDriveRoute = Boolean(id && id.startsWith("drive-"));
  const driveFileId = isDriveRoute ? id.slice("drive-".length) : null;

  const stateVideo = location.state?.video;
  const matchedSample = SAMPLE_VIDEOS.find((v) => v.id === id) || SAMPLE_VIDEOS[0];

  const [driveVideo, setDriveVideo] = useState(
    isDriveRoute && stateVideo?.id === id ? stateVideo : null
  );
  const [driveLoading, setDriveLoading] = useState(isDriveRoute && !stateVideo);
  const [driveError, setDriveError] = useState("");
  const [driveUpNext, setDriveUpNext] = useState([]);

  // Custom MeTube audio player state
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [streamError, setStreamError] = useState("");
  const [retrySeed, setRetrySeed] = useState(0);

  const [liked, setLiked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(SAMPLE_COMMENTS);

  useEffect(() => {
    setStreamError("");
    setCurrentTime(0);
    setDurationSeconds(0);
    setIsPlaying(false);
    setIsBuffering(false);

    if (!isDriveRoute || !driveFileId) {
      setDriveVideo(null);
      setDriveLoading(false);
      setDriveError("");
      return undefined;
    }

    if (stateVideo && stateVideo.id === id) {
      setDriveVideo(stateVideo);
      setDriveLoading(false);
      setDriveError("");
      return undefined;
    }

    let cancelled = false;
    const loadDriveVideo = async () => {
      setDriveLoading(true);
      setDriveError("");
      try {
        const fetched = await fetchDriveVideoById(driveFileId);
        if (!cancelled) {
          setDriveVideo(fetched);
        }
      } catch (err) {
        if (!cancelled) {
          setDriveError(
            err.response?.data?.message || "Could not load this track from Google Drive."
          );
        }
      } finally {
        if (!cancelled) {
          setDriveLoading(false);
        }
      }
    };

    loadDriveVideo();
    return () => {
      cancelled = true;
    };
  }, [id, isDriveRoute, driveFileId, stateVideo]);

  useEffect(() => {
    let cancelled = false;
    fetchRandomDriveVideos({ limit: 8 })
      .then((res) => {
        if (!cancelled) {
          const nextItems = (res.videos || []).filter((item) => item.id !== id);
          setDriveUpNext(nextItems);
          // Pre-buffer the next song so clicking Next starts immediately
          if (nextItems[0]?.driveFileId) {
            prefetchDriveMedia(nextItems[0].driveFileId);
          }
        }
      })
      .catch(() => {
        // Keep existing Up Next items if Drive is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const video = isDriveRoute ? driveVideo || stateVideo : matchedSample;
  const upNext = isDriveRoute
    ? driveUpNext.slice(0, 7)
    : [...driveUpNext, ...SAMPLE_VIDEOS.filter((v) => v.id !== video?.id)].slice(0, 7);

  // Gently trigger playback without calling el.load() (so we never abort the active stream)
  useEffect(() => {
    if (!isDriveRoute || video?.mediaType !== "audio" || !audioRef.current) return;
    const el = audioRef.current;
    if (el.paused) {
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setIsBuffering(false);
        });
      }
    }
  }, [video?.streamUrl, video?.mediaType, isDriveRoute, retrySeed]);

  const toggleAudioPlay = () => {
    if (!isDriveRoute) {
      setIsPlaying((prev) => !prev);
      return;
    }

    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const toggleMute = () => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleSeek = (e) => {
    const el = audioRef.current;
    if (!el || !durationSeconds) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    el.currentTime = ratio * durationSeconds;
    setCurrentTime(el.currentTime);
  };

  const handlePlayNext = () => {
    const next = upNext[0];
    if (next) {
      navigate(`/watch/${next.id}`, {
        state: next.source === "drive" ? { video: next } : undefined,
      });
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;

    setComments((prev) => [
      {
        id: `c-${Date.now()}`,
        author: "Alex Rivera",
        initials: "AR",
        color: "bg-rose-600",
        timeAgo: "Just now",
        text: trimmed,
        likes: 0,
      },
      ...prev,
    ]);
    setCommentText("");
  };

  if (isDriveRoute && driveLoading && !video) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-[#aaaaaa]">
        <Loader2 className="h-8 w-8 animate-spin text-[#FF0000]" />
        <p className="text-sm">Loading track...</p>
      </div>
    );
  }

  if (isDriveRoute && driveError && !video) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#303030] bg-[#181818] p-8 text-center space-y-4 mt-8">
        <AlertTriangle className="h-10 w-10 text-amber-400 mx-auto" />
        <h1 className="text-lg font-bold text-[#f1f1f1]">Unable to open track</h1>
        <p className="text-sm text-[#aaaaaa]">{driveError}</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-full bg-[#f1f1f1] px-5 py-2 text-sm font-semibold text-[#0f0f0f] hover:bg-white"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const progressPercent =
    durationSeconds > 0 ? Math.min((currentTime / durationSeconds) * 100, 100) : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto">
      {/* Primary Column: MeTube Custom Player + Metadata + Comments */}
      <div className="xl:col-span-8 space-y-5">
        {isDriveRoute && video?.mediaType === "video" ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-zinc-800 bg-black shadow-2xl">
            <video
              key={`${video.streamUrl}-${retrySeed}`}
              src={video.streamUrl}
              poster={video.thumbnail || undefined}
              preload="auto"
              controls
              autoPlay
              playsInline
              onError={() =>
                setStreamError("Unable to stream this video right now. Click Retry.")
              }
              className="h-full w-full bg-black"
            />
          </div>
        ) : (
          /* Classic MeTube 16:9 Stage Player (for Drive Audio & Sample Videos — NO Google Drive iframe) */
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-zinc-800 bg-black shadow-2xl">
            {isDriveRoute && video && (
              <audio
                ref={audioRef}
                key={`${video.streamUrl}-${retrySeed}`}
                src={video.streamUrl}
                preload="auto"
                autoPlay
                onPlay={() => {
                  setIsPlaying(true);
                  setIsBuffering(false);
                }}
                onPause={() => {
                  setIsPlaying(false);
                  setIsBuffering(false);
                }}
                onWaiting={() => {
                  if (audioRef.current && !audioRef.current.paused) {
                    setIsBuffering(true);
                  }
                }}
                onLoadedData={() => setIsBuffering(false)}
                onCanPlay={() => setIsBuffering(false)}
                onPlaying={() => {
                  setIsPlaying(true);
                  setIsBuffering(false);
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDurationSeconds(e.currentTarget.duration || 0)}
                onEnded={handlePlayNext}
                onError={() => {
                  setIsBuffering(false);
                  setIsPlaying(false);
                  setStreamError("Unable to stream this audio track right now.");
                }}
              />
            )}

            {/* Background Artwork */}
            {video.thumbnail ? (
              video.isAlbumArt ? (
                <>
                  <img
                    src={video.thumbnail}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full scale-125 object-cover blur-2xl opacity-45 brightness-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/30" />
                  <div className="absolute inset-0 flex items-center justify-center pb-10">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className={`h-36 w-36 sm:h-52 sm:w-52 rounded-2xl object-cover shadow-2xl ring-1 ring-white/20 transition-transform duration-500 ${
                        isPlaying ? "scale-105" : "scale-100"
                      }`}
                    />
                  </div>
                </>
              ) : (
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className={`h-full w-full object-cover transition-opacity duration-300 ${
                    isPlaying ? "opacity-75" : "opacity-90"
                  }`}
                />
              )
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-black">
                <Music className="h-16 w-16 text-zinc-600" />
              </div>
            )}

            {/* Error Overlay OR Center Play/Pause Button */}
            {streamError ? (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 p-6 text-center space-y-3">
                <AlertTriangle className="h-9 w-9 text-amber-400" />
                <p className="text-sm font-medium text-white">{streamError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setStreamError("");
                    setIsBuffering(true);
                    setRetrySeed((s) => s + 1);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry Playback</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={toggleAudioPlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="absolute inset-0 z-10 flex items-center justify-center group cursor-pointer"
              >
                <span
                  className={`flex h-16 w-16 items-center justify-center rounded-full bg-rose-600/90 text-white shadow-xl backdrop-blur-xs transition-all duration-200 ${
                    isPlaying
                      ? "opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-105"
                      : "opacity-100 group-hover:scale-110"
                  }`}
                >
                  {isBuffering ? (
                    <Loader2 className="h-7 w-7 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="h-7 w-7" />
                  ) : (
                    <Play className="h-7 w-7 fill-white ml-0.5" />
                  )}
                </span>
              </button>
            )}

            {/* Classic MeTube Bottom Controls Bar */}
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4 space-y-2">
              <div
                onClick={handleSeek}
                role="slider"
                aria-label="Seek audio position"
                aria-valuenow={Math.round(progressPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 w-full rounded-full bg-zinc-700 overflow-hidden cursor-pointer hover:h-2 transition-all"
              >
                <div
                  style={{
                    width: isDriveRoute ? `${progressPercent}%` : isPlaying ? "40%" : "20%",
                  }}
                  className="h-full rounded-full bg-rose-500 transition-all duration-150"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-200">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleAudioPlay}
                    className="hover:text-rose-400 font-medium cursor-pointer"
                  >
                    {isPlaying ? "Pause" : "Play"}
                  </button>

                  {upNext.length > 0 && (
                    <button
                      type="button"
                      onClick={handlePlayNext}
                      title="Play next"
                      className="inline-flex items-center gap-1 hover:text-rose-400 cursor-pointer"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                    <span>
                      {isDriveRoute
                        ? `${formatClock(currentTime)} / ${
                            durationSeconds > 0
                              ? formatClock(durationSeconds)
                              : video.duration
                          }`
                        : `05:12 / ${video.duration}`}
                    </span>
                  </button>
                </div>

                <span className="inline-flex items-center gap-2 text-zinc-300">
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold">
                    {video.mediaType === "audio" ? "HI-FI" : "1080p HD"}
                  </span>
                  <Maximize2 className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Title & Actions */}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
            {video.title}
          </h1>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                to="/channel"
                className={`flex h-11 w-11 items-center justify-center rounded-full overflow-hidden text-sm font-bold text-white ${video.channel.color}`}
              >
                {video.channel.avatarImage ? (
                  <img
                    src={video.channel.avatarImage}
                    alt={video.channel.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  video.channel.initials
                )}
              </Link>
              <div>
                <Link
                  to="/channel"
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-rose-400"
                >
                  <span>{video.channel.name}</span>
                  {video.channel.verified && (
                    <CheckCircle2 className="h-4 w-4 text-zinc-400" />
                  )}
                </Link>
                <p className="text-xs text-zinc-400">
                  {video.channel.subscribers}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSubscribed((prev) => !prev)}
                className={`ml-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  subscribed
                    ? "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                    : "bg-white text-zinc-950 hover:bg-zinc-200"
                }`}
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLiked((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  liked
                    ? "border-rose-500/50 bg-rose-500/15 text-rose-400"
                    : "border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                }`}
              >
                <ThumbsUp className="h-4 w-4" />
                <span>{video.likes}</span>
              </button>

              <button
                type="button"
                onClick={() => setSaved((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  saved
                    ? "border-rose-500/50 bg-rose-500/15 text-rose-400"
                    : "border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                }`}
              >
                <BookmarkPlus className="h-4 w-4" />
                <span>{saved ? "Saved" : "Save"}</span>
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* Description & AI / Stream Details Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <span>{video.views}</span>
              <span>•</span>
              <span>{video.uploadedAt}</span>
              <span>•</span>
              <span className="text-rose-400">{video.category}</span>
            </div>
            <p
              className={`text-sm text-zinc-300 leading-relaxed ${
                showFullDesc ? "" : "line-clamp-3"
              }`}
            >
              {video.description}
            </p>
            <button
              type="button"
              onClick={() => setShowFullDesc((prev) => !prev)}
              className="text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              {showFullDesc ? "Show less" : "Show more"}
            </button>
          </div>

          <div className="rounded-2xl border border-rose-500/20 bg-gradient-to-br from-rose-950/30 via-zinc-900 to-zinc-900 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {isDriveRoute ? "Track Info" : "MeTube AI Summary Preview"}
              </span>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">{video.aiSummary}</p>
            {video.chapters?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {video.chapters.map((ch) => (
                  <span
                    key={ch.time}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/80 px-2 py-1 text-[11px] text-zinc-300"
                  >
                    <span className="font-mono text-rose-400 mr-1">{ch.time}</span>
                    {ch.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Comments UI */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-zinc-400" />
            <h2 className="text-lg font-semibold text-white">
              {comments.length} Comments
            </h2>
          </div>

          <form onSubmit={handleAddComment} className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
              AR
            </span>
            <div className="flex-1 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment (UI preview)..."
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500 transition-colors cursor-pointer"
              >
                Comment
              </button>
            </div>
          </form>

          <div className="space-y-4 pt-2">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${comment.color}`}
                >
                  {comment.initials}
                </span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-zinc-200">{comment.author}</span>
                    <span className="text-zinc-500">{comment.timeAgo}</span>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">{comment.text}</p>
                  <div className="flex items-center gap-2 text-xs text-zinc-400 pt-0.5">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{comment.likes}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Column: Up Next */}
      <aside className="xl:col-span-4 space-y-3">
        <h2 className="text-base font-semibold text-white px-1">Up Next</h2>
        <div className="space-y-2">
          {upNext.map((item) => (
            <VideoCard key={item.id} video={item} variant="horizontal" />
          ))}
        </div>
      </aside>
    </div>
  );
}

export default Watch;
