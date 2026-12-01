import { useState } from "react";
import { Heart, MessageCircle, Play, Share2, ThumbsDown } from "lucide-react";
import { SAMPLE_VIDEOS } from "../data/mockData.js";

function Shorts() {
  const [likedIds, setLikedIds] = useState({});
  const shorts = SAMPLE_VIDEOS.slice(1, 5);

  const toggleLike = (id) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="mx-auto max-w-md space-y-8 py-4">
      {shorts.map((video) => {
        const liked = Boolean(likedIds[video.id]);
        return (
          <div key={video.id} className="flex items-end gap-3">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-[#272727] bg-[#181818] shadow-2xl">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs">
                  <Play className="h-6 w-6 fill-white ml-0.5" />
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ${video.channel.color}`}
                  >
                    {video.channel.initials}
                  </span>
                  <span className="text-sm font-semibold text-white">
                    {video.channel.handle}
                  </span>
                </div>
                <p className="text-sm font-medium text-[#f1f1f1] line-clamp-2">
                  {video.title}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 pb-2">
              <button
                type="button"
                onClick={() => toggleLike(video.id)}
                className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  liked ? "bg-[#f1f1f1] text-[#0f0f0f]" : "bg-[#272727] text-white hover:bg-[#3f3f3f]"
                }`}
              >
                <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
              </button>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#272727] text-white hover:bg-[#3f3f3f] cursor-pointer"
              >
                <ThumbsDown className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#272727] text-white hover:bg-[#3f3f3f] cursor-pointer"
              >
                <MessageCircle className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#272727] text-white hover:bg-[#3f3f3f] cursor-pointer"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default Shorts;

