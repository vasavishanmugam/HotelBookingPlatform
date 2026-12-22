export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <span>© {new Date().getFullYear()} HotelBookingPlatform · Built with .NET 10 &amp; React</span>
        <span>Microservices · YARP · Redis · SignalR</span>
      </div>
    </footer>
  );
}