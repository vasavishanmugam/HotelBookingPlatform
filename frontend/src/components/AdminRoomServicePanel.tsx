import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllRoomServiceOrders, updateRoomServiceStatus } from "../api/bookingsApi";
import { useRoomServiceHub } from "../hooks/useRoomServiceHub";

const STATUSES = ["Pending", "Preparing", "Delivered"] as const;

function formatOrderDate(dateStr?: string) {
  if (!dateStr) return "—";
  const normalized = dateStr.endsWith("Z") || dateStr.includes("+") ? dateStr : `${dateStr}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminRoomServicePanel() {
  const queryClient = useQueryClient();

  useRoomServiceHub(() => {
    queryClient.invalidateQueries({ queryKey: ["admin-room-service"] });
  });

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["admin-room-service"],
    queryFn: getAllRoomServiceOrders,
  });

  const statusMutation = useMutation({
    mutationFn: ({
      bookingId,
      orderId,
      status,
    }: {
      bookingId: number;
      orderId: number;
      status: "Pending" | "Preparing" | "Delivered";
    }) => updateRoomServiceStatus(bookingId, orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-room-service"] });
    },
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm mt-6 overflow-x-auto">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">Live Room Service Orders</h2>
        <p className="text-xs text-gray-500">Updates guest bills instantly via SignalR</p>
      </div>

      {isLoading ? (
        <div className="p-6 text-center text-gray-500 text-sm">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="p-6 text-center text-gray-500 text-sm">No room service orders yet.</div>
      ) : (
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-medium">Order #</th>
              <th className="px-4 py-3 font-medium">Booking #</th>
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Ordered At</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">#{o.id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">#{o.bookingId}</td>
                <td className="px-4 py-3 text-gray-800">{o.itemName}</td>
                <td className="px-4 py-3 font-medium">₹{o.price.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                  {formatOrderDate(o.orderedAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    {STATUSES.map((st) => (
                      <button
                        key={st}
                        onClick={() =>
                          statusMutation.mutate({
                            bookingId: o.bookingId,
                            orderId: o.id,
                            status: st,
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                          o.status === st
                            ? st === "Delivered"
                              ? "bg-green-600 text-white border-green-600"
                              : st === "Preparing"
                              ? "bg-amber-500 text-white border-amber-500"
                              : "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
