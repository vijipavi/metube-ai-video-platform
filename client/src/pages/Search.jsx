import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Sparkles } from "lucide-react";
import { SAMPLE_VIDEOS } from "../data/mockData.js";
import VideoCard from "../components/video/VideoCard.jsx";

const SORT_OPTIONS = [
  { id: "relevance", label: "Relevance" },
  { id: "views", label: "Most Viewed" },
  { id: "ai", label: "AI Indexed Only" },
];

function Search() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim();
  const [sortBy, setSortBy] = useState("relevance");

  const results = useMemo(() => {
    let list = SAMPLE_VIDEOS.filter((video) => {
      if (!query) return true;
      const needle = query.toLowerCase();
      return (
        video.title.toLowerCase().includes(needle) ||
        video.description.toLowerCase().includes(needle) ||
        video.category.toLowerCase().includes(needle) ||
        video.channel.name.toLowerCase().includes(needle)
      );
    });

    if (sortBy === "ai") {
      list = list.filter((video) => video.aiIndexed);
    } else if (sortBy === "views") {
      list = [...list].sort((a, b) => b.viewsCount - a.viewsCount);
    }

    return list;
  }, [query, sortBy]);

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white">
            {query ? `Search results for "${query}"` : "Explore MeTube"}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {results.length} {results.length === 1 ? "video" : "videos"} found
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter:
          </span>
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setSortBy(option.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                sortBy === option.id
                  ? "bg-rose-600 text-white"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
              }`}
            >
              {option.id === "ai" && <Sparkles className="h-3 w-3" />}
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {results.length ? (
        <div className="space-y-4">
          {results.map((video) => (
            <VideoCard key={video.id} video={video} variant="horizontal" />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
          <p className="text-base font-medium text-zinc-200">No matching videos</p>
          <p className="mt-1 text-sm text-zinc-400">
            Try searching for "RAG", "React", "MongoDB", or "System Design".
          </p>
        </div>
      )}
    </section>
  );
}

export default Search;

