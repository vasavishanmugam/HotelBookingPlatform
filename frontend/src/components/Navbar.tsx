import { useRef, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera, Hotel, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
          <Hotel className="w-6 h-6" />
          <span>HotelBooking</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/rooms" className="text-gray-700 hover:text-indigo-600 font-medium">
            Rooms
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/my-bookings" className="text-gray-700 hover:text-indigo-600 font-medium text-sm">My Bookings</Link>
              {user?.role === "Admin" && (
                <Link to="/admin" className="text-indigo-600 hover:text-indigo-700 font-semibold text-sm">
                  Admin
                </Link>
              )}
              <div className="hidden sm:flex items-center gap-2.5">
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
                className="flex items-center gap-1 text-red-600 hover:text-red-700 font-medium text-sm"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-indigo-600 font-medium">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
