import { useState } from "react";
import { Bell, Monitor, Shield, Sparkles, User } from "lucide-react";
import { CURRENT_USER } from "../data/mockData.js";

const TABS = [
  { id: "account", label: "Account", icon: User },
  { id: "playback", label: "Playback", icon: Monitor },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy", icon: Shield },
  { id: "ai", label: "AI Assistant", icon: Sparkles },
];

function ToggleRow({ title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-zinc-800/80 last:border-b-0">
      <div>
        <p className="text-sm font-medium text-zinc-100">{title}</p>
        <p className="text-xs text-zinc-400">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-rose-600 cursor-pointer shrink-0"
      />
    </div>
  );
}

function Settings() {
  const [activeTab, setActiveTab] = useState("account");
  const [displayName, setDisplayName] = useState(CURRENT_USER.name);
  const [bio, setBio] = useState(CURRENT_USER.bio);
  const [prefs, setPrefs] = useState({
    autoplay: true,
    captions: true,
    emailAlerts: false,
    privateSubscriptions: false,
    aiSummaries: true,
    aiChapters: true,
  });
  const [savedMsg, setSavedMsg] = useState("");

  const updatePref = (key) => (value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSavedMsg("Settings updated in local UI preview.");
  };

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Customize your MeTube profile, playback experience, and AI preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Settings Navigation */}
        <aside className="md:col-span-4 lg:col-span-3 space-y-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setSavedMsg("");
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === id
                  ? "bg-rose-500/15 text-rose-400"
                  : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </aside>

        {/* Active Panel */}
        <form
          onSubmit={handleSave}
          className="md:col-span-8 lg:col-span-9 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 space-y-5"
        >
          {activeTab === "account" && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Account Profile</h2>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Channel Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-rose-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === "playback" && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">
                Playback &amp; Performance
              </h2>
              <ToggleRow
                title="Autoplay next video"
                description="Automatically queue and play the next recommended video."
                checked={prefs.autoplay}
                onChange={updatePref("autoplay")}
              />
              <ToggleRow
                title="Always show captions"
                description="Display AI-generated transcripts and subtitles by default."
                checked={prefs.captions}
                onChange={updatePref("captions")}
              />
            </div>
          )}

          {activeTab === "notifications" && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Notifications</h2>
              <ToggleRow
                title="Email digest"
                description="Receive weekly highlights from subscribed creators."
                checked={prefs.emailAlerts}
                onChange={updatePref("emailAlerts")}
              />
            </div>
          )}

          {activeTab === "privacy" && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">Privacy</h2>
              <ToggleRow
                title="Keep subscriptions private"
                description="Hide channels you follow from your public channel profile."
                checked={prefs.privateSubscriptions}
                onChange={updatePref("privateSubscriptions")}
              />
            </div>
          )}

          {activeTab === "ai" && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">
                AI Assistant Preferences
              </h2>
              <ToggleRow
                title="Show AI summary card on Watch page"
                description="Automatically surface key takeaways beside the video description."
                checked={prefs.aiSummaries}
                onChange={updatePref("aiSummaries")}
              />
              <ToggleRow
                title="Enable semantic chapter chips"
                description="Display AI-detected topic timestamps under the player."
                checked={prefs.aiChapters}
                onChange={updatePref("aiChapters")}
              />
            </div>
          )}

          {savedMsg && (
            <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300">
              {savedMsg}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Settings;

