import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { GuestRoute, ProtectedRoute } from "./components/auth/ProtectedRoute.jsx";
import MainLayout from "./components/layout/MainLayout.jsx";
import Home from "./pages/Home.jsx";
import Shorts from "./pages/Shorts.jsx";
import Subscriptions from "./pages/Subscriptions.jsx";
import Search from "./pages/Search.jsx";
import Watch from "./pages/Watch.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Channel from "./pages/Channel.jsx";
import Upload from "./pages/Upload.jsx";
import Studio from "./pages/Studio.jsx";
import History from "./pages/History.jsx";
import Playlists from "./pages/Playlists.jsx";
import Settings from "./pages/Settings.jsx";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Main App Shell (Navbar + Collapsible Sidebar) */}
          <Route element={<MainLayout />}>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/shorts" element={<Shorts />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/search" element={<Search />} />
            <Route path="/watch" element={<Watch />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/channel" element={<Channel />} />

            {/* Protected Routes (Require Authenticated Session) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/upload" element={<Upload />} />
              <Route path="/studio" element={<Studio />} />
              <Route path="/history" element={<History />} />
              <Route path="/playlists" element={<Playlists />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          {/* Guest-only Auth Pages */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
