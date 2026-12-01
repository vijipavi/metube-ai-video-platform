import { useRef } from "react";
import { ChevronRight } from "lucide-react";

function CategoryBar({ categories, activeCategory, onSelectCategory }) {
  const scrollRef = useRef(null);

  const handleScrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 240, behavior: "smooth" });
    }
  };

  return (
    <div className="relative flex items-center">
      <div
        ref={scrollRef}
        className="flex items-center gap-3 overflow-x-auto no-scrollbar pr-12 py-1"
      >
        {categories.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#f1f1f1] text-[#0f0f0f]"
                  : "bg-[#272727] text-[#f1f1f1] hover:bg-[#3f3f3f]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Right Scroll Arrow (matches YouTube chip bar) */}
      <div className="pointer-events-none absolute right-0 inset-y-0 flex items-center bg-gradient-to-l from-[#0f0f0f] via-[#0f0f0f]/90 to-transparent pl-8">
        <button
          type="button"
          onClick={handleScrollRight}
          aria-label="Scroll categories right"
          className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full text-[#f1f1f1] hover:bg-[#272727] transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default CategoryBar;
