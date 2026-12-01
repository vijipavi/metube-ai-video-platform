import { useState } from "react";
import { Film, ImagePlus, Sparkles, UploadCloud } from "lucide-react";
import { CATEGORIES } from "../data/mockData.js";

function Upload() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("AI & ML");
  const [visibility, setVisibility] = useState("Public");
  const [aiIndexing, setAiIndexing] = useState(true);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [notice, setNotice] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotice("UI preview only — video upload to Cloudinary will be built in a later section.");
  };

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Upload Video</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Prepare your video metadata, thumbnail, and AI indexing preferences.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          {/* File Dropzone UI */}
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-900/50 p-8 text-center hover:border-rose-500/70 transition-colors cursor-pointer">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-400 mb-3">
              <UploadCloud className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-white">
              {selectedFileName || "Click to choose a video file or drag and drop"}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              MP4, WebM, or MOV up to 2GB
            </p>
            <input
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => setSelectedFileName(e.target.files?.[0]?.name || "")}
            />
          </label>

          {/* Details */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Video Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Building Production RAG Pipelines with FastAPI"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell viewers what your video covers..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
                >
                  {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Visibility
                </label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
                >
                  <option value="Public">Public</option>
                  <option value="Unlisted">Unlisted</option>
                  <option value="Private">Private</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Thumbnail + AI Settings + Submit */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">Thumbnail Preview</h2>
            <div className="aspect-video rounded-xl border border-zinc-800 bg-zinc-950 flex flex-col items-center justify-center text-zinc-500 gap-2">
              <Film className="h-8 w-8" />
              <span className="text-xs">16:9 Thumbnail Preview</span>
            </div>
            <label className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer">
              <ImagePlus className="h-4 w-4 text-rose-400" />
              <span>Upload Custom Thumbnail</span>
              <input type="file" accept="image/*" className="hidden" />
            </label>
          </div>

          <div className="rounded-2xl border border-rose-500/25 bg-rose-950/20 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-rose-400" />
                <span>AI Transcript &amp; RAG Indexing</span>
              </div>
              <input
                type="checkbox"
                checked={aiIndexing}
                onChange={(e) => setAiIndexing(e.target.checked)}
                className="h-4 w-4 accent-rose-600 cursor-pointer"
              />
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Automatically generate video chapters, summaries, and semantic embeddings
              so viewers can ask questions about this video.
            </p>
          </div>

          {notice && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {notice}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer"
          >
            Publish Video
          </button>
        </div>
      </form>
    </section>
  );
}

export default Upload;

