import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Clapperboard,
  History,
  ListVideo,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (!user) return null;

  const initials = getInitials(user.name);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
      setOpen(false);
      navigate("/login");
    } finally {
      setSigningOut(false);
    }
  };

  const menuLinks = [
    { to: "/channel", label: "Your Channel", icon: User },
    { to: "/studio", label: "MeTube Studio", icon: Clapperboard },
    { to: "/playlists", label: "Playlists", icon: ListVideo },
    { to: "/history", label: "Watch History", icon: History },
    { to: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 p-1 pr-2.5 hover:border-zinc-700 hover:bg-zinc-800 transition-colors cursor-pointer"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-700 text-xs font-bold text-white">
          {initials}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-zinc-400 transition-transform duration-200 hidden sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-zinc-800 bg-zinc-900/95 backdrop-blur-xl shadow-2xl shadow-black/60 py-2 z-50"
        >
          <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-700 text-sm font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-100">{user.name}</p>
              <p className="truncate text-xs text-zinc-400">@{user.username}</p>
            </div>
          </div>

          <div className="py-1.5">
            {menuLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800/80 hover:text-white transition-colors"
              >
                <Icon className="h-4 w-4 text-zinc-400" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          <div className="border-t border-zinc-800 pt-1.5">
            <button
              type="button"
              role="menuitem"
              disabled={signingOut}
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-2 text-sm text-rose-400 hover:bg-zinc-800/80 hover:text-rose-300 transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileDropdown;
