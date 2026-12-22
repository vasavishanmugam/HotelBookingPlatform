import { Link } from "react-router-dom";
import { ShieldCheck, UtensilsCrossed, Zap } from "lucide-react";

const FEATURES = [
  {
    icon: Zap,
    title: "Live Room Availability",
    desc: "Real-time SignalR updates show exact availability and room-type counts without refreshing.",
  },
  {
    icon: UtensilsCrossed,
    title: "Instant Room Service",
    desc: "Order food directly from your booking with live status tracking and automatic billing.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Checkout",
    desc: "JWT authentication with Redis revocation, server-side pricing, and safe sandbox payments.",
  },
];

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="inline-block text-xs font-semibold tracking-wide uppercase bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full mb-4">
          Microservices · SignalR · Redis
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 leading-tight">
          Book Your Perfect Stay
        </h1>
        <p className="text-gray-600 text-lg mb-8">
          Browse rooms with live date availability, order room service in real time, and manage every booking in one place.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/rooms"
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition"
          >
            Explore Rooms
          </Link>
          <Link
            to="/register"
            className="bg-white text-gray-800 border border-gray-300 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            Create Account
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FEATURES.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}