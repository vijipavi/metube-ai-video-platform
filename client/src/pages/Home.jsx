import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, SAMPLE_VIDEOS } from "../data/mockData.js";
import CategoryBar from "../components/video/CategoryBar.jsx";
import VideoGrid from "../components/video/VideoGrid.jsx";

function Home() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [activeCategory]);

  const handleSelectCategory = (category) => {
    if (category === activeCategory) return;
    setIsLoading(true);
    setActiveCategory(category);
  };

  const filteredVideos = useMemo(() => {
    if (activeCategory === "All") return SAMPLE_VIDEOS;
    return SAMPLE_VIDEOS.filter((video) => video.category === activeCategory);
  }, [activeCategory]);

  return (
    <section className="space-y-5">
      <div className="sticky top-14 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2 bg-[#0f0f0f]/95 backdrop-blur-md">
        <CategoryBar
          categories={CATEGORIES}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />
      </div>

      <VideoGrid
        videos={filteredVideos}
        isLoading={isLoading}
        skeletonCount={9}
        emptyTitle={`No videos in "${activeCategory}"`}
        emptyMessage={`There are currently no sample videos under the ${activeCategory} category.`}
        onResetFilter={
          activeCategory !== "All" ? () => handleSelectCategory("All") : null
        }
      />
    </section>
  );
}

export default Home;
