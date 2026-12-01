import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  BookmarkPlus,
  CheckCircle2,
  Maximize2,
  MessageSquare,
  Pause,
  Play,
  Share2,
  Sparkles,
  ThumbsUp,
  Volume2,
} from "lucide-react";
import { SAMPLE_COMMENTS, SAMPLE_VIDEOS } from "../data/mockData.js";
import VideoCard from "../components/video/VideoCard.jsx";

function Watch() {
  const { id } = useParams();
  const video = SAMPLE_VIDEOS.find((v) => v.id === id) || SAMPLE_VIDEOS[0];
  const upNext = SAMPLE_VIDEOS.filter((v) => v.id !== video.id).slice(0, 6);

  const [isPlaying, setIsPlaying] = useState(false);
  const [liked, setLiked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(SAMPLE_COMMENTS);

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

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto">
      {/* Primary Column: Player + Metadata + Comments */}
      <div className="xl:col-span-8 space-y-5">
        {/* Mock Video Player */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-zinc-800 bg-black shadow-2xl">
          <img
            src={video.thumbnail}
            alt={video.title}
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              isPlaying ? "opacity-60" : "opacity-90"
            }`}
          />

          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? "Pause video" : "Play video"}
            className="absolute inset-0 flex items-center justify-center group cursor-pointer"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600/90 text-white shadow-xl backdrop-blur-xs group-hover:scale-110 transition-transform">
              {isPlaying ? (
                <Pause className="h-7 w-7" />
              ) : (
                <Play className="h-7 w-7 fill-white ml-0.5" />
              )}
            </span>
          </button>

          {/* Bottom Controls Bar */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 space-y-2">
            <div className="h-1.5 w-full rounded-full bg-zinc-700 overflow-hidden">
              <div
                className={`h-full rounded-full bg-rose-500 transition-all duration-500 ${
                  isPlaying ? "w-2/5" : "w-1/4"
                }`}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-200">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="hover:text-rose-400 cursor-pointer"
                >
                  {isPlaying ? "Pause" : "Play"}
                </button>
                <span className="inline-flex items-center gap-1 text-zinc-300">
                  <Volume2 className="h-4 w-4" />
                  <span>05:12 / {video.duration}</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-2 text-zinc-300">
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold">
                  1080p HD
                </span>
                <Maximize2 className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>

        {/* Title & Actions */}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
            {video.title}
          </h1>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                to="/channel"
                className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white ${video.channel.color}`}
              >
                {video.channel.initials}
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
                  {video.channel.subscribers} subscribers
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

        {/* Description & AI Insights Box */}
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
              <span>MeTube AI Summary Preview</span>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">{video.aiSummary}</p>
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

