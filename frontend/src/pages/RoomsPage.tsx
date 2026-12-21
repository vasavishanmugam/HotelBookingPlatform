import { useMemo, useState } from "react";
import { useQuery, keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { BedDouble, CalendarDays, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { searchRooms } from "../api/roomsApi";
import { getBookedRoomIds } from "../api/bookingsApi";
import { useAuth } from "../context/AuthContext";
import { useRoomHub } from "../hooks/useRoomHub";
import { useRoomServiceHub } from "../hooks/useRoomServiceHub";
import BookingModal from "../components/BookingModal";
import type { Room } from "../types/room";

const ROOM_TYPES = ["", "Standard", "Deluxe", "Suite", "Executive Suite"];

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function RoomsPage() {
  useRoomHub();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(addDays(today, 1));

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [roomType, setRoomType] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 6;

  // Live refresh availability whenever a booking is created or cancelled
  useRoomServiceHub(() => {
    queryClient.invalidateQueries({ queryKey: ["booked-rooms"] });
  });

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

  const { data: bookedRoomIds = [] } = useQuery({
    queryKey: ["booked-rooms", checkIn, checkOut],
    queryFn: () => getBookedRoomIds(checkIn, checkOut),
  });

  const bookedSet = useMemo(() => new Set(bookedRoomIds), [bookedRoomIds]);

  const typeSummary = useMemo(() => {
    const map = new Map<string, { total: number; free: number }>();
    (data?.items ?? []).forEach((r) => {
      const entry = map.get(r.roomType) ?? { total: 0, free: 0 };
      entry.total += 1;
      if (r.isAvailable && !bookedSet.has(r.id)) entry.free += 1;
      map.set(r.roomType, entry);
    });
    return Array.from(map.entries());
  }, [data?.items, bookedSet]);

  const resetFilters = () => {
    setRoomType("");
    setMinPrice("");
    setMaxPrice("");
    setOnlyAvailable(false);
    setSortBy("");
    setCheckIn(today);
    setCheckOut(addDays(today, 1));
    setPageNumber(1);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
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

      {/* Date Availability Strip + Type Counts */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5 text-indigo-800 font-semibold">
            <CalendarDays className="w-4 h-4" />
            <span>Availability for:</span>
          </div>
          <input
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => {
              const next = e.target.value;
              setCheckIn(next);
              if (next) setCheckOut(addDays(next, 1));
            }}
            className="px-2.5 py-1.5 bg-white border border-indigo-200 rounded-lg text-sm"
          />
          <span className="text-indigo-700">to</span>
          <input
            type="date"
            min={checkIn ? addDays(checkIn, 1) : today}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-indigo-200 rounded-lg text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {typeSummary.map(([type, counts]) => (
            <span
              key={type}
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                counts.free > 0
                  ? "bg-white text-green-700 border-green-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {type}: {counts.free}/{counts.total} available
            </span>
          ))}
        </div>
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
            {data?.items.map((room) => {
              const isBookedForDates = bookedSet.has(room.id);
              const canBook = room.isAvailable && !isBookedForDates;

              return (
                <div
                  key={room.id}
                  className={`bg-white rounded-xl border shadow-sm p-5 flex flex-col justify-between transition ${
                    canBook ? "border-gray-200 hover:shadow-md" : "border-gray-200 opacity-75"
                  }`}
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
                        className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
                          !room.isAvailable
                            ? "bg-red-50 text-red-700 border-red-200"
                            : isBookedForDates
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-green-50 text-green-700 border-green-200"
                        }`}
                      >
                        {!room.isAvailable
                          ? "Maintenance"
                          : isBookedForDates
                          ? "Booked"
                          : "Available"}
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
                      disabled={!canBook}
                      onClick={() => {
                        if (!isAuthenticated) {
                          navigate("/login");
                          return;
                        }
                        setSelectedRoom(room);
                      }}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
                    >
                      {!room.isAvailable ? "Unavailable" : isBookedForDates ? "Booked" : "Book Now"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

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
        <BookingModal room={selectedRoom} onClose={() => setSelectedRoom(null)} />
      )}
    </div>
  );
}