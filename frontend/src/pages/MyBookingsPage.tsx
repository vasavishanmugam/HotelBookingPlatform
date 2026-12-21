import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Receipt, UtensilsCrossed } from "lucide-react";
import {
  cancelBooking,
  getBookingBill,
  getMyBookings,
  orderRoomService,
} from "../api/bookingsApi";
import type { BookingBill } from "../types/booking";
import { CreditCard } from "lucide-react";
import PaymentModal from "../components/PaymentModal";
import { useRoomServiceHub } from "../hooks/useRoomServiceHub";

export default function MyBookingsPage() {
  const queryClient = useQueryClient();
  const [activeBill, setActiveBill] = useState<BookingBill | null>(null);
    useRoomServiceHub(async (evt) => {
    queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
    if (activeBill && activeBill.id === evt.bookingId) {
      const updated = await getBookingBill(evt.bookingId);
      setActiveBill(updated);
    }
  });

  const [orderBookingId, setOrderBookingId] = useState<number | null>(null);
  const [itemName, setItemName] = useState("Breakfast Combo");
  const [itemPrice, setItemPrice] = useState("500");
  const [payTarget, setPayTarget] = useState<{ id: number; amount: number } | null>(null);

  const { data: bookings, isLoading, isError } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: getMyBookings,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => cancelBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      setActiveBill(null);
    },
  });

  const orderMutation = useMutation({
    mutationFn: ({ id, name, price }: { id: number; name: string; price: number }) =>
      orderRoomService(id, name, price),
    onSuccess: async (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      const updatedBill = await getBookingBill(variables.id);
      setActiveBill(updatedBill);
      setOrderBookingId(null);
    },
  });

  const handleViewBill = async (bookingId: number) => {
    const bill = await getBookingBill(bookingId);
    setActiveBill(bill);
  };

  if (isLoading) {
    return <div className="max-w-5xl mx-auto p-8 text-gray-600">Loading your bookings...</div>;
  }

  if (isError) {
    return (
      <div className="max-w-5xl mx-auto p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          Failed to load bookings. Make sure <strong>Booking.API (5019)</strong> and{" "}
          <strong>ApiGateway (5000)</strong> are running.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Bookings</h1>

      {!bookings || bookings.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-500">
          You don&apos;t have any bookings yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-900">
                      Booking #{b.id} · Room {b.roomId}
                    </span>
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                        b.status === "Cancelled"
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-green-50 text-green-700 border border-green-200"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {new Date(b.checkInDate).toLocaleDateString()} →{" "}
                    {new Date(b.checkOutDate).toLocaleDateString()}
                  </p>
                  <p className="text-base font-bold text-indigo-700 mt-1">
                    Total: ₹{b.totalPrice.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleViewBill(b.id)}
                    className="flex items-center gap-1 px-3 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Receipt className="w-4 h-4" /> View Bill
                  </button>

                  {b.status !== "Cancelled" && (
                    <>
                      <button
                        onClick={() => setOrderBookingId(orderBookingId === b.id ? null : b.id)}
                        className="flex items-center gap-1 px-3 py-2 text-sm font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg hover:bg-indigo-100"
                      >
                        <UtensilsCrossed className="w-4 h-4" /> Room Service
                      </button>
                      <button
                        onClick={() => cancelMutation.mutate(b.id)}
                        disabled={cancelMutation.isPending}
                        className="px-3 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>

              {orderBookingId === b.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="Item name (e.g., Dinner)"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    placeholder="Price (₹)"
                    className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <button
                    onClick={() =>
                      orderMutation.mutate({
                        id: b.id,
                        name: itemName,
                        price: Number(itemPrice),
                      })
                    }
                    disabled={orderMutation.isPending}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {orderMutation.isPending ? "Ordering..." : "Place Order"}
                  </button>
                </div>
              )}

              {activeBill && activeBill.id === b.id && (
                <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-gray-900">Itemized Bill</span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        activeBill.paymentStatus === "Paid"
                          ? "bg-green-100 text-green-700"
                          : activeBill.paymentStatus === "Cancelled"
                          ? "bg-gray-200 text-gray-700"
                          : activeBill.paymentStatus === "Refund Pending"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      Payment: {activeBill.paymentStatus}
                    </span>
                  </div>
                  {activeBill.roomServiceOrders.length === 0 ? (
                    <p className="text-gray-500">No room service orders yet.</p>
                  ) : (
                    <ul className="space-y-1 mb-2">
                      {activeBill.roomServiceOrders.map((o) => (
                        <li key={o.id} className="flex justify-between text-gray-700">
                          <span>
                            {o.itemName} <span className="text-xs text-gray-500">({o.status})</span>
                          </span>
                          <span>₹{o.price.toLocaleString("en-IN")}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200">
                    <span>Grand Total</span>
                    <span>₹{activeBill.totalPrice.toLocaleString("en-IN")}</span>
                  </div>
                  {activeBill.paymentStatus === "Pending" && (
                    <button
                      onClick={() =>
                        setPayTarget({ id: activeBill.id, amount: activeBill.totalPrice })
                      }
                      className="mt-3 w-full flex items-center justify-center gap-2 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700"
                    >
                      <CreditCard className="w-4 h-4" /> Pay Now (₹
                      {activeBill.totalPrice.toLocaleString("en-IN")})
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {payTarget && (
        <PaymentModal
          bookingId={payTarget.id}
          amount={payTarget.amount}
          onClose={() => setPayTarget(null)}
          onSuccess={async () => {
            queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
            const updatedBill = await getBookingBill(payTarget.id);
            setActiveBill(updatedBill);
          }}
        />
      )}
    </div>
  );
}