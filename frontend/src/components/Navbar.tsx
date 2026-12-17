import { Link} from "react-router-dom";
import { Hotel } from "lucide-react";

export default function Navbar() {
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
                    <Link to="/login" className="text-gray-700 hover:text-indigo-600 font-medium">
                        Login
                    </Link>
                    <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
                        Register
                    </Link>
                </div>
            </div>
        </nav>
    )
}