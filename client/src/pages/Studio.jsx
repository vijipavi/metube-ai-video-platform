import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Sparkles, ThumbsUp, Trash2, Upload, Users, Video } from "lucide-react";
import { SAMPLE_VIDEOS } from "../data/mockData.js";

function Studio() {
  const [videos, setVideos] = useState(SAMPLE_VIDEOS.slice(0, 6));

  const stats = [
    { label: "Total Views", value: "1.24M", delta: "+14.2%", icon: Eye },
    { label: "Subscribers", value: "148K", delta: "+2.8K", icon: Users },
    { label: "Published Videos", value: String(videos.length), delta: "Active", icon: Video },
    { label: "AI Indexed", value: "92%", delta: "RAG Ready", icon: Sparkles },
  ];

  const handleRemove = (id) => {
    setVideos((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Creator Studio</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Monitor channel performance and manage your uploaded videos.
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 transition-colors"
        >
          <Upload className="h-4 w-4" />
          <span>Upload New Video</span>
        </Link>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, delta, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-2"
          >
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">{label}</span>
              <Icon className="h-4 w-4 text-rose-400" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-white">{value}</span>
              <span className="text-xs font-medium text-emerald-400">{delta}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Content Management Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
        <div className="border-b border-zinc-800 px-5 py-4">
          <h2 className="text-base font-semibold text-white">Channel Content</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 bg-zinc-950/60 text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Video</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">AI Status</th>
                <th className="px-5 py-3.5">Views</th>
                <th className="px-5 py-3.5">Likes</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {videos.map((video) => (
                <tr key={video.id} className="hover:bg-zinc-900/80 transition-colors">
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/watch/${video.id}`}
                      className="flex items-center gap-3 group min-w-[240px]"
                    >
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="h-12 w-20 shrink-0 rounded-lg object-cover border border-zinc-800"
                      />
                      <span className="line-clamp-2 font-medium text-zinc-100 group-hover:text-rose-400">
                        {video.title}
                      </span>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-zinc-400 whitespace-nowrap">
                    {video.category}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    {video.aiIndexed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                        <Sparkles className="h-3 w-3" />
                        Indexed
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-400">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-zinc-300 whitespace-nowrap">
                    {video.views}
                  </td>
                  <td className="px-5 py-3.5 text-zinc-300 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="h-3.5 w-3.5 text-zinc-500" />
                      {video.likes}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemove(video.id)}
                      aria-label={`Remove ${video.title}`}
                      className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}

              {!videos.length && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-zinc-400">
                    All sample rows removed from preview.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default Studio;

