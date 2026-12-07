import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { fetchRandomDriveVideos } from "../api/driveApi.js";
import CategoryBar from "../components/video/CategoryBar.jsx";
import VideoGrid from "../components/video/VideoGrid.jsx";

function Home() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [driveVideos, setDriveVideos] = useState([]);
  const [driveTotal, setDriveTotal] = useState(0);
  const [driveLoading, setDriveLoading] = useState(true);
  const [driveError, setDriveError] = useState("");

  const loadDriveDiscover = useCallback(async ({ forceRefresh = false } = {}) => {
    setDriveLoading(true);
    setDriveError("");
    try {
      const data = await fetchRandomDriveVideos({ limit: 12, refresh: forceRefresh });
      const items = data.videos || [];
      setDriveVideos(items);
      setDriveTotal(data.totalAvailable || 0);
      setActiveCategory("All");
    } catch (err) {
      setDriveVideos([]);
      setDriveError(
        err.response?.data?.message ||
          "Unable to reach the backend server or Google Drive folder."
      );
    } finally {
      setDriveLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDriveDiscover();
  }, [loadDriveDiscover]);

  // Build category filter chips dynamically from loaded Google Drive media
  const categories = useMemo(() => {
    const genres = new Set();
    for (const item of driveVideos) {
      if (item.category) genres.add(item.category);
    }
    return ["All", ...Array.from(genres)];
  }, [driveVideos]);

  const filteredVideos = useMemo(() => {
    if (activeCategory === "All") return driveVideos;
    return driveVideos.filter((video) => video.category === activeCategory);
  }, [activeCategory, driveVideos]);

  return (
    <section className="space-y-6">
      {/* Sticky Category Bar + Shuffle Control */}
      <div className="sticky top-14 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2 bg-[#0f0f0f]/95 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CategoryBar
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
            />
          </div>

          <button
            type="button"
            onClick={() => loadDriveDiscover({ forceRefresh: false })}
            disabled={driveLoading}
            title={
              driveTotal > 0
                ? `Shuffle from ${driveTotal} Google Drive tracks`
                : "Refresh Google Drive feed"
            }
            className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#272727] px-3.5 py-1.5 text-sm font-medium text-[#f1f1f1] hover:bg-[#3f3f3f] transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${driveLoading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh Discover</span>
          </button>
        </div>
      </div>

      {driveError ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#303030] bg-[#181818] p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#f1f1f1]">
                Unable to load Google Drive files
              </p>
              <p className="mt-1 text-xs text-[#aaaaaa]">{driveError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadDriveDiscover({ forceRefresh: true })}
            className="shrink-0 rounded-full bg-[#f1f1f1] px-4 py-2 text-xs font-semibold text-[#0f0f0f] hover:bg-white cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : (
        <VideoGrid
          videos={filteredVideos}
          isLoading={driveLoading}
          skeletonCount={12}
          emptyTitle="No files found in Google Drive"
          emptyMessage="Add video or audio files to your configured Google Drive folder and click Refresh Discover."
          onResetFilter={() => loadDriveDiscover({ forceRefresh: true })}
        />
      )}
    </section>
  );
}

export default Home;
