import { Link } from "react-router-dom";
import { SAMPLE_VIDEOS } from "../data/mockData.js";
import VideoGrid from "../components/video/VideoGrid.jsx";

function Subscriptions() {
  const subscribedVideos = SAMPLE_VIDEOS.filter((v) => !v.isSponsored);

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#f1f1f1]">Latest from Subscriptions</h1>
        <Link
          to="/channel"
          className="text-sm font-medium text-[#3ea6ff] hover:underline"
        >
          Manage
        </Link>
      </div>

      <VideoGrid videos={subscribedVideos} />
    </section>
  );
}

export default Subscriptions;

