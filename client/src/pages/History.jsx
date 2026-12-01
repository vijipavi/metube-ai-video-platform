import { useMemo, useState } from "react";
import { PauseCircle, Search, Trash2, X } from "lucide-react";
import { INITIAL_HISTORY_ITEMS, SAMPLE_VIDEOS } from "../data/mockData.js";
import VideoCard from "../components/video/VideoCard.jsx";

function History() {
  const [items, setItems] = useState(INITIAL_HISTORY_ITEMS);
  const [filterQuery, setFilterQuery] = useState("");
  const [paused, setPaused] = useState(false);

  const historyVideos = useMemo(() => {
    return items
      .map((entry) => {
        const video = SAMPLE_VIDEOS.find((v) => v.id === entry.videoId);
        return video ? { ...entry, video } : null;
      })
      .filter(Boolean)
      .filter(({ video }) =>
        video.title.toLowerCase().includes(filterQuery.trim().toLowerCase())
      );
  }, [items, filterQuery]);

  const removeEntry = (videoId) => {
    setItems((prev) => prev.filter((item) => item.videoId !== videoId));
  };

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Watch History</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Videos you recently watched on MeTube.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search watch history..."
              className="rounded-full border border-zinc-800 bg-zinc-900 py-2 pl-9 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer"
          >
            <PauseCircle className="h-4 w-4 text-rose-400" />
            <span>{paused ? "Resume History" : "Pause History"}</span>
          </button>

          <button
            type="button"
            onClick={() => setItems([])}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-rose-400 hover:bg-zinc-800 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {historyVideos.length ? (
        <div className="space-y-4">
          {historyVideos.map(({ video, watchedAt }) => (
            <div key={video.id} className="space-y-1">
              <p className="px-2 text-xs font-medium text-zinc-500">{watchedAt}</p>
              <VideoCard
                video={video}
                variant="horizontal"
                actionSlot={
                  <button
                    type="button"
                    onClick={() => removeEntry(video.id)}
                    aria-label={`Remove ${video.title} from history`}
                    className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                }
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
          <p className="text-base font-medium text-zinc-200">Watch history is empty</p>
          <p className="mt-1 text-sm text-zinc-400">
            Videos you watch will appear here.
          </p>
        </div>
      )}
    </section>
  );
}

export default History;

