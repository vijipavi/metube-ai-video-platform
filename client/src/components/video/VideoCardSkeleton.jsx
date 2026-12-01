function VideoCardSkeleton({ variant = "grid" }) {
  const isHorizontal = variant === "horizontal";

  return (
    <div
      aria-hidden="true"
      className={`animate-pulse ${
        isHorizontal ? "flex flex-col sm:flex-row gap-4 p-2.5" : "flex flex-col gap-3"
      }`}
    >
      {/* Thumbnail skeleton */}
      <div
        className={`rounded-xl bg-zinc-800/80 ${
          isHorizontal ? "w-full sm:w-64 md:w-72 shrink-0 aspect-video" : "w-full aspect-video"
        }`}
      />

      {/* Metadata skeleton */}
      <div className="flex flex-1 min-w-0 gap-3">
        {!isHorizontal && (
          <div className="mt-0.5 h-9 w-9 shrink-0 rounded-full bg-zinc-800/80" />
        )}

        <div className="flex-1 space-y-2.5 py-0.5">
          <div className="h-4 w-11/12 rounded-md bg-zinc-800/80" />
          <div className="h-4 w-3/4 rounded-md bg-zinc-800/80" />
          <div className="h-3 w-1/2 rounded-md bg-zinc-800/60 pt-1" />
        </div>
      </div>
    </div>
  );
}

export default VideoCardSkeleton;

