import { useState } from "react";
import { Link } from "react-router-dom";
import { ListVideo, Lock, Globe, Plus } from "lucide-react";
import { SAMPLE_PLAYLISTS, SAMPLE_VIDEOS } from "../data/mockData.js";

function Playlists() {
  const [playlists, setPlaylists] = useState(SAMPLE_PLAYLISTS);
  const [newTitle, setNewTitle] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = (e) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    setPlaylists((prev) => [
      {
        id: `pl-${Date.now()}`,
        title: trimmed,
        description: "Custom playlist created in UI preview.",
        visibility: "Private",
        updatedAt: "Just now",
        videoIds: ["vid-1"],
      },
      ...prev,
    ]);
    setNewTitle("");
    setShowCreate(false);
  };

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Playlists</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Organize saved tutorials, AI deep dives, and study queues.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Playlist</span>
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Enter playlist title..."
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-500 cursor-pointer"
          >
            Create
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {playlists.map((playlist) => {
          const coverVideo =
            SAMPLE_VIDEOS.find((v) => v.id === playlist.videoIds[0]) || SAMPLE_VIDEOS[0];

          return (
            <div
              key={playlist.id}
              className="group rounded-2xl border border-zinc-800 bg-zinc-900/70 overflow-hidden hover:border-zinc-700 transition-colors"
            >
              <Link to={`/watch/${coverVideo.id}`} className="relative block aspect-video">
                <img
                  src={coverVideo.thumbnail}
                  alt={playlist.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-y-0 right-0 w-24 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center gap-1 text-white">
                  <span className="text-base font-bold">{playlist.videoIds.length}</span>
                  <ListVideo className="h-5 w-5 text-rose-400" />
                </div>
              </Link>

              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-white truncate">{playlist.title}</h2>
                  <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                    {playlist.visibility === "Private" ? (
                      <Lock className="h-3 w-3" />
                    ) : (
                      <Globe className="h-3 w-3" />
                    )}
                    {playlist.visibility}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 line-clamp-2">{playlist.description}</p>
                <p className="text-[11px] text-zinc-500">{playlist.updatedAt}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Playlists;

