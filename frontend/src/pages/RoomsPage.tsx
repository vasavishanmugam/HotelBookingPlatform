import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { BedDouble, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { searchRooms } from "../api/roomsApi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BookingModal from "../components/BookingModal";
import type { Room } from "../types/room";
import { useRoomHub } from "../hooks/useRoomHub";

const ROOM_TYPES = ["", "Standard", "Deluxe", "Suite", "Executive Suite"];

export default function RoomsPage() {
  useRoomHub();
  const [roomType, setRoomType] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const pageSize = 6;

  const queryParams = {
    roomType: roomType || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    isAvailable: onlyAvailable ? true : undefined,
    sortBy: sortBy || undefined,
    pageNumber,
    pageSize,
  };

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["rooms", queryParams],
    queryFn: () => searchRooms(queryParams),
    placeholderData: keepPreviousData,
  });

  const resetFilters = () => {
    setRoomType("");
    setMinPrice("");
    setMaxPrice("");
    setOnlyAvailable(false);
    setSortBy("");
    setPageNumber(1);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Explore Rooms</h1>
          <p className="text-sm text-gray-600">
            {data ? `${data.totalCount} room(s) found` : "Browse available rooms"}
            {isFetching && !isLoading ? " · Updating..." : ""}
          </p>
        </div>
        <button
          onClick={resetFilters}
          className="text-sm text-indigo-600 hover:underline font-medium self-start"
        >
          Reset Filters
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <select
          value={roomType}
          onChange={(e) => {
            setRoomType(e.target.value);
            setPageNumber(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {ROOM_TYPES.map((type) => (
            <option key={type || "all"} value={type}>
              {type || "All Room Types"}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={0}
          placeholder="Min Price (₹)"
          value={minPrice}
          onChange={(e) => {
            setMinPrice(e.target.value);
            setPageNumber(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <input
          type="number"
          min={0}
          placeholder="Max Price (₹)"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setPageNumber(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPageNumber(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Sort: Default</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>

        <label className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => {
              setOnlyAvailable(e.target.checked);
              setPageNumber(1);
            }}
            className="w-4 h-4 accent-indigo-600"
          />
          Available only
        </label>
      </div>

      {/* Loading / Error / Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 bg-gray-200 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          Failed to load rooms. Make sure <strong>ApiGateway (5000)</strong> and{" "}
          <strong>Catalog.API (5128)</strong> are running.
        </div>
      ) : data && data.items.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-500">
          <Search className="w-8 h-8 mx-auto mb-2 text-gray-400" />
          <p className="font-medium">No rooms match your filters.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data?.items.map((room) => (
              <div
                key={room.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 text-indigo-600">
                      <BedDouble className="w-5 h-5" />
                      <span className="font-bold text-gray-900 text-lg">
                        Room {room.roomNumber}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        room.isAvailable
                          ? "bg-green-50 text-green-700 border border-green-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}
                    >
                      {room.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">{room.roomType}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div>
                    <span className="text-xl font-bold text-gray-900">
                      ₹{room.pricePerNight.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-gray-500"> / night</span>
                  </div>
                  <button
                    disabled={!room.isAvailable}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    onClick={() => {
                      if (!isAuthenticated) {
                        navigate("/login");
                        return;
                      }
                      setSelectedRoom(room);
                    }}
                    >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                disabled={pageNumber === 1}
                className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium bg-white hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <span className="text-sm text-gray-700">
                Page <strong>{data.pageNumber}</strong> of <strong>{data.totalPages}</strong>
              </span>
              <button
                onClick={() => setPageNumber((p) => Math.min(data.totalPages, p + 1))}
                disabled={pageNumber === data.totalPages}
                className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium bg-white hover:bg-gray-50 disabled:opacity-40"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
      {selectedRoom && (
        <BookingModal room={selectedRoom} onClose={() => setSelectedRoom(null)}/>
      )}
    </div>
  );
}