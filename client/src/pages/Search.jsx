import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, SlidersHorizontal } from "lucide-react";
import { fetchDriveVideos } from "../api/driveApi.js";
import VideoCard from "../components/video/VideoCard.jsx";

const SORT_OPTIONS = [
  { id: "relevance", label: "Relevance" },
  { id: "size", label: "Largest File" },
];

function Search() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim();
  const [sortBy, setSortBy] = useState("relevance");
  const [driveItems, setDriveItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchDriveVideos({ page: 1, limit: 50 })
      .then((res) => {
        if (!cancelled) {
          setDriveItems(res.videos || []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDriveItems([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(() => {
    let list = driveItems.filter((item) => {
      if (!query) return true;
      const needle = query.toLowerCase();
      return (
        item.title.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        (item.channel?.name || "").toLowerCase().includes(needle) ||
        (item.album || "").toLowerCase().includes(needle)
      );
    });

    if (sortBy === "size") {
      list = [...list].sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    }

    return list;
  }, [driveItems, query, sortBy]);

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white">
            {query ? `Search results for "${query}"` : "Explore Google Drive Media"}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {loading
              ? "Searching your Google Drive library..."
              : `${results.length} ${results.length === 1 ? "track" : "tracks"} found`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Sort:
          </span>
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setSortBy(option.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                sortBy === option.id
                  ? "bg-[#f1f1f1] text-[#0f0f0f]"
                  : "bg-[#272727] text-[#f1f1f1] hover:bg-[#3f3f3f]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-zinc-400 gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#FF0000]" />
          <span className="text-sm">Loading Google Drive library...</span>
        </div>
      ) : results.length ? (
        <div className="space-y-4">
          {results.map((video) => (
            <VideoCard key={video.id} video={video} variant="horizontal" />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
          <p className="text-base font-medium text-zinc-200">No matching files found</p>
          <p className="mt-1 text-sm text-zinc-400">
            Try searching by song title, artist name, or album.
          </p>
        </div>
      )}
    </section>
  );
}

export default Search;
