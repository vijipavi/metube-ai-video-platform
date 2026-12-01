import { NavLink } from "react-router-dom";
import {
  Clapperboard,
  History,
  Home,
  ListVideo,
  Settings,
  Tv,
  Upload,
  UserCircle2,
  X,
} from "lucide-react";

/* Custom YouTube-style Shorts icon */
function ShortsIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14.5 3.5a3.2 3.2 0 0 1 2.7 4.9l-1.1 1.7 1.4.8a3.2 3.2 0 0 1 0 5.5l-5.7 3.3a3.2 3.2 0 0 1-4.8-2.8 3.2 3.2 0 0 1 1.6-2.8l1.1-.6-1.4-.8a3.2 3.2 0 0 1 0-5.5l4.6-2.7c.5-.3 1-.5 1.6-.5Z" />
      <polygon points="10.5 9.5 15 12 10.5 14.5 10.5 9.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* Custom YouTube-style Subscriptions icon */
function SubscriptionsIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 4h10" />
      <path d="M5 7h14" />
      <rect x="3" y="10" width="18" height="11" rx="2" />
      <polygon points="10.5 13 15 15.5 10.5 18 10.5 13" fill="currentColor" stroke="none" />
    </svg>
  );
}

const MINI_RAIL_LINKS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/shorts", label: "Shorts", icon: ShortsIcon },
  { to: "/subscriptions", label: "Subscriptions", icon: SubscriptionsIcon },
  { to: "/channel", label: "You", icon: UserCircle2 },
];

const PRIMARY_LINKS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/shorts", label: "Shorts", icon: ShortsIcon },
  { to: "/subscriptions", label: "Subscriptions", icon: SubscriptionsIcon },
];

const YOU_LINKS = [
  { to: "/channel", label: "Your channel", icon: Tv },
  { to: "/history", label: "History", icon: History },
  { to: "/playlists", label: "Playlists", icon: ListVideo },
  { to: "/studio", label: "MeTube Studio", icon: Clapperboard },
  { to: "/upload", label: "Upload video", icon: Upload },
];

const ACCOUNT_LINKS = [{ to: "/settings", label: "Settings", icon: Settings }];

function ExpandedSection({ title, links, onNavigate }) {
  return (
    <div className="space-y-0.5">
      {title && (
        <p className="px-3 pb-1.5 text-xs font-semibold text-[#aaaaaa]">{title}</p>
      )}
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              isActive
                ? "bg-[#272727] text-white font-medium"
                : "text-[#f1f1f1] hover:bg-[#272727]/70"
            }`
          }
        >
          <Icon className="h-5 w-5 shrink-0" />
          <span className="truncate">{label}</span>
        </NavLink>
      ))}
    </div>
  );
}

function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Mobile / Tablet Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Mobile / Tablet Slide-over Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-[#0f0f0f] p-3 transition-transform duration-200 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-[#272727]">
          <span className="text-base font-bold text-white">MeTube</span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-full p-1.5 text-[#aaaaaa] hover:bg-[#272727] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-4 overflow-y-auto h-[calc(100%-3.5rem)]">
          <ExpandedSection links={PRIMARY_LINKS} onNavigate={onCloseMobile} />
          <div className="border-t border-[#272727] pt-3">
            <ExpandedSection title="You" links={YOU_LINKS} onNavigate={onCloseMobile} />
          </div>
          <div className="border-t border-[#272727] pt-3">
            <ExpandedSection links={ACCOUNT_LINKS} onNavigate={onCloseMobile} />
          </div>
        </nav>
      </aside>

      {/* Desktop Collapsible Sidebar (Exact 72px Mini-Rail: Home, Shorts, Subscriptions, You) */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#0f0f0f] sticky top-14 h-[calc(100vh-3.5rem)] transition-all duration-200 ${
          collapsed ? "w-[72px] px-1 pt-1" : "w-60 px-3 py-3"
        }`}
      >
        {collapsed ? (
          <nav className="space-y-1">
            {MINI_RAIL_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1.5 rounded-xl py-3.5 px-1 transition-colors ${
                    isActive
                      ? "text-white font-medium"
                      : "text-[#f1f1f1] hover:bg-[#272727]/70"
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] leading-none">{label}</span>
              </NavLink>
            ))}
          </nav>
        ) : (
          <nav className="flex-1 space-y-4 overflow-y-auto no-scrollbar">
            <ExpandedSection links={PRIMARY_LINKS} />
            <div className="border-t border-[#272727] pt-3">
              <ExpandedSection title="You" links={YOU_LINKS} />
            </div>
            <div className="border-t border-[#272727] pt-3">
              <ExpandedSection links={ACCOUNT_LINKS} />
            </div>
          </nav>
        )}
      </aside>
    </>
  );
}

export default Sidebar;
