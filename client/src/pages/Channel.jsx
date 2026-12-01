import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clapperboard, ListVideo, Users } from "lucide-react";
import { CURRENT_USER, SAMPLE_PLAYLISTS, SAMPLE_VIDEOS } from "../data/mockData.js";
import VideoGrid from "../components/video/VideoGrid.jsx";

function Channel() {
  const [activeTab, setActiveTab] = useState("videos");
  const [subscribed, setSubscribed] = useState(false);

  const channelVideos = SAMPLE_VIDEOS.filter(
    (v) => v.channel.handle === CURRENT_USER.handle || v.category === "Web Dev"
  );

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      {/* Banner */}
      <div
        className={`h-36 sm:h-48 w-full rounded-2xl border border-zinc-800 bg-gradient-to-r ${CURRENT_USER.bannerGradient} p-6 flex items-end`}
      >
        <span className="rounded-full bg-black/40 backdrop-blur-xs px-3 py-1 text-xs font-medium text-zinc-200 border border-white/10">
          Creator Channel
        </span>
      </div>

      {/* Channel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-700 text-2xl font-bold text-white ring-4 ring-zinc-950">
            {CURRENT_USER.avatarInitials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white">{CURRENT_USER.name}</h1>
              <CheckCircle2 className="h-5 w-5 text-rose-400" />
            </div>
            <p className="text-sm text-zinc-400">
              {CURRENT_USER.handle} • {CURRENT_USER.subscribers} subscribers •{" "}
              {channelVideos.length} videos
            </p>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-300 line-clamp-2">
              {CURRENT_USER.bio}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubscribed((prev) => !prev)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              subscribed
                ? "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                : "bg-white text-zinc-950 hover:bg-zinc-200"
            }`}
          >
            {subscribed ? "Subscribed" : "Subscribe"}
          </button>
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <Clapperboard className="h-4 w-4" />
            <span>Manage Studio</span>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800">
        {["videos", "playlists", "about"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors cursor-pointer ${
              activeTab === tab
                ? "border-rose-500 text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "videos" && <VideoGrid videos={channelVideos} />}

      {activeTab === "playlists" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SAMPLE_PLAYLISTS.map((pl) => (
            <Link
              key={pl.id}
              to="/playlists"
              className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                <span className="inline-flex items-center gap-1.5 text-rose-400 font-medium">
                  <ListVideo className="h-4 w-4" />
                  {pl.videoIds.length} videos
                </span>
                <span>{pl.visibility}</span>
              </div>
              <h3 className="font-semibold text-white">{pl.title}</h3>
              <p className="mt-1 text-sm text-zinc-400 line-clamp-2">{pl.description}</p>
            </Link>
          ))}
        </div>
      )}

      {activeTab === "about" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">Description</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">{CURRENT_USER.bio}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">Channel Stats</h2>
            <div className="flex items-center gap-2 text-sm text-zinc-300">
              <Users className="h-4 w-4 text-rose-400" />
              <span>{CURRENT_USER.subscribers} subscribers</span>
            </div>
            <p className="text-sm text-zinc-400">Joined November 2026</p>
            <p className="text-sm text-zinc-400">2.4M total views</p>
          </div>
        </div>
      )}
    </section>
  );
}

export default Channel;

