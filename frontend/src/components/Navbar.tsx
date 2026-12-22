import { useRef, useState, type ChangeEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Camera, Hotel, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const desktopNavClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? "bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
    : "text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-lg text-sm font-medium transition";

const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? "block px-3 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white"
    : "block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const storageKey = user?.email ? `avatar_${user.email}` : "";
  const [avatar, setAvatar] = useState<string | null>(() =>
    storageKey ? localStorage.getItem(storageKey) : null
  );

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storageKey) return;
    if (file.size > 1024 * 1024) {
      alert("Please select an image smaller than 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      localStorage.setItem(storageKey, base64);
      setAvatar(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = async () => {
    await logout();
    setAvatar(null);
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
          <Hotel className="w-6 h-6" />
          <span>HotelBooking</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-2">
          <NavLink to="/rooms" className={desktopNavClass}>
            Rooms
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/my-bookings" className={desktopNavClass}>
                My Bookings
              </NavLink>
              {user?.role === "Admin" && (
                <NavLink to="/admin" className={desktopNavClass}>
                  Admin
                </NavLink>
              )}
              <div className="flex items-center gap-2.5 pl-3 ml-2 border-l border-gray-200">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload profile photo"
                  className="relative group w-9 h-9 rounded-full overflow-hidden bg-indigo-600 text-white flex items-center justify-center text-sm font-semibold uppercase"
                >
                  {avatar ? (
                    <img src={avatar} alt={user?.name} className="w-full h-full object-cover" />
                  ) : (
                    user?.name?.charAt(0) || "U"
                  )}
                  <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Camera className="w-4 h-4 text-white" />
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Link to="/profile" className="flex flex-col leading-tight hover:opacity-80">
                  <span className="text-sm font-medium text-gray-800">{user?.name}</span>
                  <span className="text-xs text-indigo-600 font-medium">{user?.role}</span>
                </Link>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 ml-2 text-red-600 hover:text-red-700 font-medium text-sm"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={desktopNavClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={desktopNavClass}>
                Register
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="md:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3 space-y-1.5">
          <NavLink to="/rooms" onClick={closeMenu} className={mobileNavClass}>
            Rooms
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/my-bookings" onClick={closeMenu} className={mobileNavClass}>
                My Bookings
              </NavLink>
              <NavLink to="/profile" onClick={closeMenu} className={mobileNavClass}>
                Profile ({user?.name} · {user?.role})
              </NavLink>
              {user?.role === "Admin" && (
                <NavLink to="/admin" onClick={closeMenu} className={mobileNavClass}>
                  Admin Dashboard
                </NavLink>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-sm font-medium text-red-600 flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMenu} className={mobileNavClass}>
                Login
              </NavLink>
              <NavLink to="/register" onClick={closeMenu} className={mobileNavClass}>
                Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
