import thumb1 from "../assets/thumbnails/thumb-1.jpg";
import thumb2 from "../assets/thumbnails/thumb-2.jpg";
import thumb3 from "../assets/thumbnails/thumb-3.jpg";
import thumb4 from "../assets/thumbnails/thumb-4.jpg";
import thumb5 from "../assets/thumbnails/thumb-5.jpg";
import thumb6 from "../assets/thumbnails/thumb-6.jpg";
import avatar1 from "../assets/thumbnails/avatar-1.jpg";
import avatar2 from "../assets/thumbnails/avatar-2.jpg";

/**
 * Fallback SVG data URI generator for secondary catalog items.
 */
const makeThumbnail = (title, accentFrom, accentTo, tag) => {
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const safeTag = tag.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${accentFrom}" />
          <stop offset="100%" stop-color="${accentTo}" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#bg)" />
      <rect x="36" y="34" rx="8" ry="8" width="136" height="28" fill="#000000" fill-opacity="0.45" />
      <text x="104" y="53" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#ffffff" text-anchor="middle">${safeTag}</text>
      <text x="36" y="290" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="700" fill="#ffffff">${safeTitle.slice(0, 34)}</text>
      <rect x="36" y="310" width="76" height="4" rx="2" fill="#ff0000" />
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const CATEGORIES = [
  "All",
  "Music",
  "APIs",
  "Intelligence",
  "Mixes",
  "Podcasts",
  "Data analysis",
  "Live",
  "Website",
  "Kanda Shasti Kavasam",
  "Gopinath",
  "Security",
  "Gaming",
  "Tamil Cinema",
  "News",
];

export const CURRENT_USER = {
  name: "Alex Rivera",
  handle: "@alexrivera",
  email: "alex.rivera@metube.dev",
  avatarInitials: "B",
  subscribers: "148K",
  bio: "Building full-stack AI systems, React architectures, and developer tools. Weekly deep dives into RAG, vector search, and scalable web apps.",
  bannerGradient: "from-rose-600/40 via-zinc-900 to-indigo-900/50",
};

export const SAMPLE_VIDEOS = [
  {
    id: "vid-1",
    title: "Pro Credits For Developers",
    description:
      "Qoder developer credits — full power at half price for building AI-powered applications and APIs.",
    thumbnail: thumb1,
    duration: "0:30",
    views: "Sponsored",
    viewsCount: 184200,
    uploadedAt: "Qoder",
    category: "APIs",
    aiIndexed: true,
    isSponsored: true,
    hasBuiltInBadge: true,
    channel: {
      name: "Sponsored • Qoder",
      handle: "@qoder",
      initials: "Q",
      avatarImage: avatar1,
      color: "bg-zinc-700",
      verified: false,
      subscribers: "120K",
    },
    likes: "2.4K",
    chapters: [
      { time: "00:00", label: "Developer Pro Credits overview" },
      { time: "00:15", label: "Getting started with API keys" },
    ],
    aiSummary: "Developer spotlight featuring Qoder Pro Credits for AI coding workflows.",
  },
  {
    id: "vid-2",
    title: "How to Choose the Best Agentic AI Framework 🔥 | Use Cases Explained | தமிழ்",
    description:
      "Complete tier-list comparison of CrewAI, n8n, AutoGen, and LangGraph for real-world agentic AI workflows explained in Tamil.",
    thumbnail: thumb2,
    duration: "29:48",
    views: "3.3K",
    viewsCount: 3300,
    uploadedAt: "11h ago",
    category: "Intelligence",
    aiIndexed: true,
    hasBuiltInBadge: true,
    channel: {
      name: "AI Coach John (Tamil)",
      handle: "@aicoachjohn",
      initials: "AJ",
      avatarImage: avatar2,
      color: "bg-indigo-600",
      verified: false,
      subscribers: "84K",
    },
    likes: "640",
    chapters: [
      { time: "00:00", label: "What makes an Agentic AI framework" },
      { time: "08:40", label: "CrewAI vs n8n vs AutoGen" },
      { time: "21:15", label: "Picking the right stack" },
    ],
    aiSummary:
      "Compares CrewAI, n8n, and AutoGen across automation, multi-agent collaboration, and production readiness.",
  },
  {
    id: "vid-3",
    title: "My Mix",
    description:
      "Non-stop devotional and Tamil cinema music mix featuring Sai Abhyankkar, Murugan songs, Ghibran, Gold Devaraj, and more.",
    thumbnail: thumb3,
    duration: "15:00",
    views: "Playlist",
    viewsCount: 250000,
    uploadedAt: "Updated today",
    category: "Mixes",
    aiIndexed: false,
    isMix: true,
    hasBuiltInBadge: true,
    hideAvatar: true,
    subtitleOverride: "Sai Abhyankkar, Murugan songs, Ghibran, Gold Devaraj, and more",
    footerLabel: "Playlist",
    channel: {
      name: "Sai Abhyankkar, Murugan songs, Ghibran, Gold Devaraj, and more",
      handle: "@mymix",
      initials: "MM",
      color: "bg-amber-700",
      verified: false,
      subscribers: "500K",
    },
    likes: "19K",
    chapters: [
      { time: "00:00", label: "Adi Meedhu Adivaithu Part 2" },
      { time: "07:30", label: "Non-stop Murugan Songs" },
    ],
    aiSummary: "Curated 15-minute non-stop devotional and Tamil music mix.",
  },
  {
    id: "vid-4",
    title: "குருவின் திருவடி வழிபாடு | Guru Pooja Live Stream",
    description:
      "Live devotional broadcast featuring traditional rituals, floral offerings, and chants.",
    thumbnail: thumb4,
    duration: "LIVE",
    views: "2.1K watching",
    viewsCount: 2100,
    uploadedAt: "Live now",
    category: "Live",
    aiIndexed: false,
    isLive: true,
    hasBuiltInBadge: true,
    channel: {
      name: "Kanda Shasti Kavasam",
      handle: "@devotionallive",
      initials: "KS",
      color: "bg-sky-700",
      verified: true,
      subscribers: "310K",
    },
    likes: "1.4K",
    chapters: [{ time: "00:00", label: "Live Morning Pooja" }],
    aiSummary: "Live devotional broadcast stream.",
  },
  {
    id: "vid-5",
    title: "AI SHOPS FOR ME — Autonomous Browser Agents Tested!",
    description:
      "Testing autonomous AI shopping agents side-by-side on real e-commerce stores, price comparisons, and checkout safety.",
    thumbnail: thumb5,
    duration: "18:24",
    views: "48K views",
    viewsCount: 48000,
    uploadedAt: "2 days ago",
    category: "Intelligence",
    aiIndexed: true,
    hasBuiltInBadge: true,
    channel: {
      name: "TechPulse AI",
      handle: "@techpulseai",
      initials: "TP",
      color: "bg-orange-600",
      verified: true,
      subscribers: "412K",
    },
    likes: "3.8K",
    chapters: [
      { time: "00:00", label: "Setting up the shopping benchmark" },
      { time: "09:10", label: "Comparing agent accuracy" },
    ],
    aiSummary: "Benchmarks autonomous browser agents on multi-step online shopping tasks.",
  },
  {
    id: "vid-6",
    title: "Usure Needhan Pulla - Video Song | Mandaadi | Tamil Cinema",
    description:
      "Official 4K video song Usure Needhan Pulla from Mandaadi.",
    thumbnail: thumb6,
    duration: "4:16",
    views: "1.2M views",
    viewsCount: 1200000,
    uploadedAt: "5 days ago",
    category: "Tamil Cinema",
    aiIndexed: false,
    hasBuiltInBadge: true,
    channel: {
      name: "Think Music India",
      handle: "@thinkmusic",
      initials: "TM",
      color: "bg-rose-700",
      verified: true,
      subscribers: "14M",
    },
    likes: "92K",
    chapters: [{ time: "00:00", label: "Official Video Song" }],
    aiSummary: "Official Tamil Cinema music video release.",
  },
  {
    id: "vid-7",
    title: "Building Production RAG Pipelines with FastAPI & Vector Search",
    description:
      "A complete walkthrough of chunking strategies, dense embeddings, hybrid retrieval, and streaming LLM responses.",
    thumbnail: makeThumbnail("Production RAG Pipelines", "#1e1b4b", "#881337", "APIS & AI"),
    duration: "24:18",
    views: "184K views",
    viewsCount: 184200,
    uploadedAt: "2 days ago",
    category: "APIs",
    aiIndexed: true,
    channel: {
      name: "NeuralStack",
      handle: "@neuralstack",
      initials: "NS",
      color: "bg-rose-600",
      verified: true,
      subscribers: "412K",
    },
    likes: "12.4K",
    chapters: [
      { time: "00:00", label: "Why naive chunking fails" },
      { time: "04:45", label: "Designing the embedding worker" },
    ],
    aiSummary: "Covers semantic chunking and hybrid retrieval scoring for video Q&A.",
  },
  {
    id: "vid-8",
    title: "Data Analysis with Python & DuckDB at 100M Rows",
    description:
      "Benchmarking DuckDB and Polars for interactive local analytics on large parquet datasets.",
    thumbnail: makeThumbnail("Data Analysis at 100M Rows", "#0f172a", "#0369a1", "DATA ANALYSIS"),
    duration: "19:35",
    views: "76K views",
    viewsCount: 76000,
    uploadedAt: "4 days ago",
    category: "Data analysis",
    aiIndexed: true,
    channel: {
      name: "DataCraft",
      handle: "@datacraft",
      initials: "DC",
      color: "bg-cyan-600",
      verified: true,
      subscribers: "195K",
    },
    likes: "5.2K",
    chapters: [{ time: "00:00", label: "Parquet columnar scans" }],
    aiSummary: "Shows how DuckDB executes analytical SQL queries directly on Parquet files.",
  },
  {
    id: "vid-9",
    title: "Late Night Synthwave Mix for Deep Focus Coding",
    description:
      "90 minutes of ambient analog synth textures designed for uninterrupted programming.",
    thumbnail: makeThumbnail("Midnight Synthwave Focus", "#4c1d95", "#be123c", "MUSIC"),
    duration: "1:28:12",
    views: "418K views",
    viewsCount: 418000,
    uploadedAt: "3 weeks ago",
    category: "Music",
    aiIndexed: false,
    isMix: true,
    channel: {
      name: "AnalogWave",
      handle: "@analogwave",
      initials: "AW",
      color: "bg-fuchsia-600",
      verified: true,
      subscribers: "510K",
    },
    likes: "29K",
    chapters: [{ time: "00:00", label: "Horizon Drift" }],
    aiSummary: "Instrumental ambient synthwave soundtrack curated for deep work.",
  },
];

export const SAMPLE_COMMENTS = [
  {
    id: "c-1",
    author: "Maya Lin",
    initials: "ML",
    color: "bg-emerald-600",
    timeAgo: "1 day ago",
    text: "Great comparison of the agentic frameworks! The tier list breakdown made everything super clear.",
    likes: 142,
  },
  {
    id: "c-2",
    author: "Devon Brooks",
    initials: "DB",
    color: "bg-sky-600",
    timeAgo: "18 hours ago",
    text: "Love the new MeTube layout — feels crisp and responsive!",
    likes: 58,
  },
];

export const SAMPLE_PLAYLISTS = [
  {
    id: "pl-1",
    title: "AI Engineering & Agents",
    description: "Deep dives on CrewAI, RAG, embeddings, and FastAPI workers.",
    visibility: "Public",
    updatedAt: "Updated 2 days ago",
    videoIds: ["vid-2", "vid-5", "vid-7"],
  },
  {
    id: "pl-2",
    title: "My Mix & Music",
    description: "Tamil cinema hits, devotional songs, and focus synthwave.",
    visibility: "Public",
    updatedAt: "Updated today",
    videoIds: ["vid-3", "vid-6", "vid-9"],
  },
  {
    id: "pl-3",
    title: "Watch Later",
    description: "Saved videos for weekend study.",
    visibility: "Private",
    updatedAt: "Updated yesterday",
    videoIds: ["vid-4", "vid-8"],
  },
];

export const INITIAL_HISTORY_ITEMS = [
  { videoId: "vid-2", watchedAt: "Today • 10:15 AM", progress: 82 },
  { videoId: "vid-3", watchedAt: "Today • 9:05 AM", progress: 100 },
  { videoId: "vid-5", watchedAt: "Yesterday", progress: 45 },
  { videoId: "vid-6", watchedAt: "Yesterday", progress: 90 },
];
