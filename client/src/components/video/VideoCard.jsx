import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  CheckCircle2,
  Clock,
  Film,
  HardDrive,
  ListVideo,
  MoreVertical,
  Music,
  Play,
  Share2,
} from "lucide-react";
import { prefetchDriveMedia } from "../../api/driveApi.js";

function VideoCard({ video, variant = "grid", actionSlot = null }) {
  const [watchLater, setWatchLater] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const menuRef = useRef(null);
  const isHorizontal = variant === "horizontal";
  const isAudio = video.mediaType === "audio";

  useEffect(() => {
    setImgError(false);
  }, [video.thumbnail]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  const handleToggleWatchLater = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWatchLater((prev) => !prev);
    setMenuOpen(false);
  };

  const watchRoute = `/watch/${video.id}`;
  const linkState = video.source === "drive" ? { video } : undefined;

  const triggerPrefetch = () => {
    if (video.source === "drive" && video.driveFileId) {
      prefetchDriveMedia(video.driveFileId);
    }
  };

  return (
    <article
      onMouseEnter={triggerPrefetch}
      onMouseDown={triggerPrefetch}
      onTouchStart={triggerPrefetch}
      className={`group rounded-xl transition-colors duration-200 ${
        isHorizontal
          ? "flex flex-col sm:flex-row gap-4 p-2 hover:bg-[#272727]/40"
          : "flex flex-col gap-3"
      }`}
    >
      {/* Thumbnail */}
      <Link
        to={watchRoute}
        state={linkState}
        className={`relative block overflow-hidden rounded-xl bg-[#272727] ${
          isHorizontal ? "w-full sm:w-64 md:w-72 shrink-0 aspect-video" : "w-full aspect-video"
        }`}
      >
        {video.thumbnail && !imgError ? (
          video.isAlbumArt ? (
            <div className="relative h-full w-full overflow-hidden bg-[#141414]">
              <img
                src={video.thumbnail}
                alt=""
                aria-hidden="true"
                className="h-full w-full scale-125 object-cover blur-xl opacity-55 brightness-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
              <div className="relative z-10 flex h-full w-full items-center justify-center p-3">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  loading="lazy"
                  onError={() => setImgError(true)}
                  className="h-full aspect-square rounded-lg object-cover shadow-2xl ring-1 ring-white/15 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </div>
          ) : (
            <img
              src={video.thumbnail}
              alt={video.title}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          )
        ) : isAudio ? (
          <div className="relative flex h-full w-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#2a0a18] via-[#171226] to-[#0f172a] p-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-400 shadow-lg">
              <Music className="h-7 w-7" />
            </div>
            <p className="line-clamp-1 max-w-[85%] text-xs font-medium text-zinc-200">
              {video.title}
            </p>
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-800 via-zinc-900 to-black text-zinc-400">
            <Film className="h-9 w-9 text-zinc-500" />
            <span className="text-xs font-medium text-zinc-400">
              {video.source === "drive" ? "Google Drive Video" : "Preview"}
            </span>
          </div>
        )}

        {/* Subtle hover vignette + centered play cue */}
        <div className="pointer-events-none absolute inset-0 bg-black/15 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/75 text-white shadow-lg scale-90 group-hover:scale-100 transition-transform duration-200">
            <Play className="h-5 w-5 fill-white ml-0.5" />
          </span>
        </div>

        {/* Source Badge for Google Drive Media */}
        {video.source === "drive" && (
          <span className="absolute left-2 top-2 z-20 inline-flex items-center gap-1 rounded-md bg-black/75 backdrop-blur-xs px-2 py-0.5 text-[11px] font-medium text-emerald-300 border border-emerald-500/30">
            {isAudio ? <Music className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
            {isAudio ? "Audio" : "Drive"}
          </span>
        )}

        {/* Quick Hover Watch Later Button (non-sponsored cards) */}
        {!video.isSponsored && (
          <button
            type="button"
            onClick={handleToggleWatchLater}
            title={watchLater ? "Saved to Watch Later" : "Watch later"}
            aria-label={watchLater ? "Saved to Watch Later" : "Watch later"}
            className={`absolute right-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-md bg-black/80 text-white transition-opacity duration-150 cursor-pointer ${
              watchLater
                ? "opacity-100 text-emerald-400"
                : "opacity-0 group-hover:opacity-100 hover:bg-black"
            }`}
          >
            {watchLater ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
          </button>
        )}

        {/* Bottom-right Duration / Mix / Live badge */}
        {!video.hasBuiltInBadge && (
          <span
            className={`absolute bottom-2 right-2 z-20 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-white ${
              video.isLive ? "bg-[#cc0000]" : "bg-black/80"
            }`}
          >
            {video.isMix ? (
              <>
                <ListVideo className="h-3 w-3" />
                <span>Mix</span>
              </>
            ) : (
              video.duration
            )}
          </span>
        )}
      </Link>

      {/* Metadata Row */}
      <div className="flex flex-1 min-w-0 gap-3">
        {!isHorizontal && !video.hideAvatar && (
          <Link
            to="/channel"
            aria-label={video.channel.name}
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full overflow-hidden text-xs font-bold text-white ${video.channel.color}`}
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
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <Link
              to={watchRoute}
              state={linkState}
              className="line-clamp-2 text-[15px] font-medium text-[#f1f1f1] group-hover:text-white leading-snug"
            >
              {video.title}
            </Link>

            {actionSlot || (
              <div className="relative shrink-0" ref={menuRef}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setMenuOpen((prev) => !prev);
                  }}
                  aria-label="More options"
                  className="rounded-full p-1 text-[#aaaaaa] hover:bg-[#272727] hover:text-white cursor-pointer"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-1 w-48 rounded-xl border border-[#303030] bg-[#212121] py-1.5 shadow-xl z-30">
                    <button
                      type="button"
                      onClick={handleToggleWatchLater}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-[#f1f1f1] hover:bg-[#383838] cursor-pointer"
                    >
                      <Clock className="h-4 w-4 text-[#aaaaaa]" />
                      <span>
                        {watchLater ? "Remove from Watch later" : "Save to Watch later"}
                      </span>
                    </button>
                    <Link
                      to="/playlists"
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-[#f1f1f1] hover:bg-[#383838]"
                    >
                      <ListVideo className="h-4 w-4 text-[#aaaaaa]" />
                      <span>Save to playlist</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-[#f1f1f1] hover:bg-[#383838] cursor-pointer"
                    >
                      <Share2 className="h-4 w-4 text-[#aaaaaa]" />
                      <span>Share</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Subtitle / Channel / Stats */}
          {video.isMix ? (
            <div className="mt-1 text-[13px] text-[#aaaaaa] leading-snug space-y-0.5">
              <p className="line-clamp-1">{video.subtitleOverride || video.channel.name}</p>
              <p>{video.footerLabel || "Playlist"}</p>
            </div>
          ) : video.isSponsored ? (
            <div className="mt-1 space-y-3">
              <p className="text-[13px] text-[#aaaaaa]">
                <span className="font-semibold text-[#f1f1f1]">Sponsored</span> •{" "}
                {video.uploadedAt}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to={watchRoute}
                  className="rounded-full bg-[#272727] py-2 text-center text-sm font-medium text-[#f1f1f1] hover:bg-[#3f3f3f] transition-colors"
                >
                  Watch
                </Link>
                <Link
                  to={watchRoute}
                  className="rounded-full bg-[#f1f1f1] py-2 text-center text-sm font-medium text-[#0f0f0f] hover:bg-white transition-colors"
                >
                  Visit site
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-1 flex flex-col text-[13px] text-[#aaaaaa] leading-tight space-y-0.5">
              <Link
                to="/channel"
                className="inline-flex items-center gap-1 hover:text-[#f1f1f1] transition-colors w-fit"
              >
                <span>{video.channel.name}</span>
                {video.channel.verified && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#aaaaaa]" />
                )}
              </Link>
              <div className="flex items-center gap-1.5">
                <span>{video.views}</span>
                <span>•</span>
                <span>{video.uploadedAt}</span>
              </div>
            </div>
          )}

          {isHorizontal && (
            <p className="mt-2 hidden sm:line-clamp-2 text-xs text-[#aaaaaa] leading-relaxed">
              {video.description}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default VideoCard;
