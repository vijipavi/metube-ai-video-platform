import { Film, RotateCcw } from "lucide-react";
import VideoCard from "./VideoCard.jsx";
import VideoCardSkeleton from "./VideoCardSkeleton.jsx";

function VideoGrid({
  videos,
  isLoading = false,
  skeletonCount = 9,
  emptyTitle = "No videos found",
  emptyMessage = "Try selecting a different category to discover more content.",
  onResetFilter = null,
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8">
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <VideoCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!videos.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#303030] bg-[#181818] px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#272727] text-[#FF0000] mb-4">
          <Film className="h-7 w-7" />
        </div>
        <h2 className="text-base font-semibold text-[#f1f1f1]">{emptyTitle}</h2>
        <p className="mt-1.5 max-w-md text-sm text-[#aaaaaa]">{emptyMessage}</p>

        {onResetFilter && (
          <button
            type="button"
            onClick={onResetFilter}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#f1f1f1] px-4 py-2 text-sm font-medium text-[#0f0f0f] hover:bg-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Show all videos</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}

export default VideoGrid;
