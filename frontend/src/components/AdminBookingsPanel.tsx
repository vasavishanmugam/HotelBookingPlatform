import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllBookings } from "../api/bookingsApi";
import { useRoomServiceHub } from "../hooks/useRoomServiceHub";
import type { Booking } from "../types/booking";

function formatDate(dateStr?: string) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminBookingsPanel() {
  const queryClient = useQueryClient();

  // Auto-refresh on Booking Create / Cancel via SignalR
  useRoomServiceHub(() => {
    queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
  });

  const { data: bookings = [], isLoading, isError } = useQuery<Booking[]>({
    queryKey: ["admin-bookings"],
    queryFn: getAllBookings,
  });

  const formatBookedAtIST = (value?: string) => {
  if (!value || value.startsWith("0001-01-01")) return "—";
  const utcString = value.endsWith("Z") ? value : `${value}Z`;
  return new Date(utcString).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};


  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm mt-6 overflow-x-auto">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">All Guest Bookings</h2>
        <p className="text-xs text-gray-500">Live updates via SignalR when guests book or cancel</p>
      </div>

      {isLoading ? (
        <div className="p-6 text-center text-gray-500 text-sm">Loading bookings...</div>
      ) : isError ? (
        <div className="p-6 text-center text-red-600 text-sm">
          Failed to load bookings. Check Booking.API is running.
        </div>
      ) : bookings.length === 0 ? (
        <div className="p-6 text-center text-gray-500 text-sm">No bookings yet.</div>
      ) : (
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-medium">Booking #</th>
              <th className="px-4 py-3 font-medium">Room ID</th>
              <th className="px-4 py-3 font-medium">Guest ID</th>
              <th className="px-4 py-3 font-medium">Check-In</th>
              <th className="px-4 py-3 font-medium">Check-Out</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Booking</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Booked At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bookings.map((b) => {
              const payment = b.paymentStatus || "Pending";
              return (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">#{b.id}</td>
                  <td className="px-4 py-3 text-gray-700">{b.roomId}</td>
                  <td className="px-4 py-3 text-gray-500">#{b.userId}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDate(b.checkInDate)}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDate(b.checkOutDate)}</td>
                  <td className="px-4 py-3 font-medium">₹{b.totalPrice.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        b.status === "Confirmed"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        payment === "Paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : payment === "Refund Pending"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {payment}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                    {formatBookedAtIST(b.createdAt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
