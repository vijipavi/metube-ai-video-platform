function MeTubeLogo({ showWordmark = true, showTag = true, size = "md" }) {
  const iconDimensions = size === "lg" ? "h-8 w-10" : "h-6 w-8";
  const textSize = size === "lg" ? "text-xl" : "text-[19px]";

  return (
    <span className="inline-flex items-center gap-1.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconDimensions} shrink-0 drop-shadow-xs`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="metubeNavGrad" x1="8" y1="10" x2="56" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF1E1E" />
            <stop offset="100%" stopColor="#CC0000" />
          </linearGradient>
        </defs>
        <rect x="4" y="10" width="56" height="44" rx="14" fill="url(#metubeNavGrad)" />
        <path d="M26 22.5L43 32L26 41.5V22.5Z" fill="#FFFFFF" />
        <path
          d="M49 15L50.3 18.2L53.5 19.5L50.3 20.8L49 24L47.7 20.8L44.5 19.5L47.7 18.2L49 15Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
      </svg>

      {showWordmark && (
        <span className="inline-flex items-start">
          <span className={`${textSize} font-bold tracking-tight text-white leading-none`}>
            MeTube
          </span>
          {showTag && (
            <span className="ml-1 -mt-0.5 text-[10px] font-medium text-[#aaaaaa]">
              AI
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export default MeTubeLogo;

