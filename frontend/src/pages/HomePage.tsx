import { Link } from "react-router-dom";

export default function HomePage() {
    return (
        <div className="max-w-6xl max-auto px-4 py-20 text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Book Your Perfect Stay
            </h1>
            <p className="text-gray-600 text-lg mb-8 max-w-xl mx-auto">
                Browse luxury rooms, order room service with live updates, and book securely in seconds.
            </p>
            <Link to="/rooms" className="inline-block gb-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition">
                Explore Rooms
            </Link>
        </div>
    );
}