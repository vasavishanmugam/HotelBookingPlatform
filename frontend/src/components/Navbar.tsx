import { Link, useNavigate} from "react-router-dom";
import { Hotel, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const {isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    }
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
                            <div className="hidden sm:flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-semibold uppercase">
                                {user?.name?.charAt(0) || "U"}
                                </div>
                                <div className="flex flex-col leading-tight">
                                <span className="text-sm font-medium text-gray-800">
                                    {user?.name}
                                </span>
                                <span className="text-xs text-indigo-600 font-medium">
                                    {user?.role}
                                </span>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="flex items-center gap-1 text-red-600 hover:text-red-700 font-medium text-sm">
                            <LogOut className="w-4 h-4"/>
                            Logout
                        </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-700 hover:text-indigo-600 font-medium">
                                Login
                            </Link>
                            <Link to="/register" className=" bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}