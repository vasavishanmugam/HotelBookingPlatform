import { Link } from "react-router-dom";

export default function NotFoundPage() {
    return (
        <div className="max-w-lg mx-auto px-4 py-24 text-center">
            <p className="text-6xl font-bold text-indigo-600 mb-3">404</p>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Page Not Found</h1>
            <p className="text-gray-600 text-sm mb-6">
                The page you are looking for doesn&apos;t exist or has been moved.
            </p>
            <Link to="/rooms" className="inline-block bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700">
            Browse Rooms</Link>
        </div>
    );
}