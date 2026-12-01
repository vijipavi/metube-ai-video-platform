import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Bell, LogIn, Menu, Mic, Plus, Search, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import MeTubeLogo from "../common/MeTubeLogo.jsx";
import ProfileDropdown from "../common/ProfileDropdown.jsx";

function Navbar({ onToggleSidebar }) {
  const [query, setQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigate("/search");
    } else {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
    setMobileSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 h-14 bg-[#0f0f0f]/95 backdrop-blur-md">
      <div className="flex h-full items-center justify-between gap-3 px-3 sm:px-4">
        {mobileSearchOpen ? (
          <form onSubmit={handleSearch} className="flex w-full items-center gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Close search"
              className="rounded-full p-2 text-[#f1f1f1] hover:bg-[#272727]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="relative flex-1">
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="w-full rounded-full border border-[#303030] bg-[#121212] py-2 pl-4 pr-10 text-sm text-[#f1f1f1] placeholder:text-[#888888] focus:border-[#1c62b9] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#aaaaaa] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              aria-label="Search"
              className="rounded-full bg-[#222222] p-2.5 text-white hover:bg-[#3f3f3f]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <>
            {/* Left: Hamburger + MeTube Logo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onToggleSidebar}
                aria-label="Toggle navigation sidebar"
                className="rounded-full p-2 text-[#f1f1f1] hover:bg-[#272727] transition-colors cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link to="/" className="group transition-transform hover:scale-[1.02]">
                <MeTubeLogo />
              </Link>
            </div>

            {/* Center: Search Bar + Mic Button */}
            <div className="hidden sm:flex flex-1 max-w-2xl items-center justify-center gap-3 px-4">
              <form onSubmit={handleSearch} className="flex flex-1 max-w-[540px] items-center">
                <div className="flex w-full items-center rounded-full border border-[#303030] bg-[#121212] focus-within:border-[#1c62b9] overflow-hidden">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search"
                    className="w-full bg-transparent py-2 pl-4 pr-3 text-sm text-[#f1f1f1] placeholder:text-[#888888] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="p-1.5 text-[#aaaaaa] hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="border-l border-[#303030] bg-[#222222] px-5 py-2 text-[#f1f1f1] hover:bg-[#2c2c2c] transition-colors cursor-pointer"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </div>
              </form>

              <button
                type="button"
                aria-label="Search with your voice"
                title="Voice search (coming soon)"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#222222] text-[#f1f1f1] hover:bg-[#3f3f3f] transition-colors cursor-pointer"
              >
                <Mic className="h-4 w-4" />
              </button>
            </div>

            {/* Right: + Create, Notifications, Profile / Sign In */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setMobileSearchOpen(true)}
                aria-label="Open search"
                className="rounded-full p-2 text-[#f1f1f1] hover:bg-[#272727] sm:hidden"
              >
                <Search className="h-5 w-5" />
              </button>

              <Link
                to="/upload"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#272727] px-3.5 py-2 text-sm font-medium text-[#f1f1f1] hover:bg-[#3f3f3f] transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Create</span>
              </Link>

              <Link
                to="/history"
                aria-label="Notifications"
                title="Recent activity"
                className="relative hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-[#f1f1f1] hover:bg-[#272727] transition-colors"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#FF0000]" />
              </Link>

              {isAuthenticated ? (
                <ProfileDropdown />
              ) : (
                !isLoading && (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#303030] px-3.5 py-1.5 text-sm font-medium text-[#3ea6ff] hover:bg-[#263850]/50 transition-colors"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Sign in</span>
                  </Link>
                )
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
