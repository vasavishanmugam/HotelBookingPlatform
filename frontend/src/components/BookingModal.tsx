import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createBooking } from "../api/bookingsApi";
import type { Room } from "../types/room";
import axios from "axios";

interface Props {
  room: Room;
  onClose: () => void;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export default function BookingModal({ room, onClose }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = addDays(today, 1);
  const dayAfter = addDays(today, 2);

  const [checkInDate, setCheckInDate] = useState(tomorrow);
  const [checkOutDate, setCheckOutDate] = useState(dayAfter);
  const [error, setError] = useState("");

  const handleCheckInChange = (newCheckIn: string) => {
    setCheckInDate(newCheckIn);
    if (newCheckIn) {
      setCheckOutDate(addDays(newCheckIn, 1));
    }
  };

  const nights =
    checkInDate && checkOutDate
      ? Math.max(
          0,
          Math.round(
            (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) /
              86400000
          )
        )
      : 0;

  const estimatedTotal = nights * room.pricePerNight;

  const mutation = useMutation({
    mutationFn: () =>
      createBooking({
        roomId: room.id,
        checkInDate,
        checkOutDate,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      onClose();
      navigate("/my-bookings");
    },
    onError: (err: unknown) => {
     const msg = axios.isAxiosError(err)
        ? err.response?.data?.message || err.response?.data?.detail
        : undefined;
      setError(msg || "Booking failed. Please check the selected dates.");
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (nights <= 0) {
      setError("Check-out date must be after check-in date.");
      return;
    }
    mutation.mutate();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            Book Room {room.roomNumber} ({room.roomType})
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Check-In Date
            </label>
            <input
              type="date"
              required
              min={today}
              value={checkInDate}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Check-Out Date
            </label>
            <input
              type="date"
              required
              min={checkInDate ? addDays(checkInDate, 1) : today}
              value={checkOutDate}
              onChange={(e) => setCheckOutDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm space-y-1">
            <div className="flex justify-between text-gray-600">
              <span>Rate</span>
              <span>₹{room.pricePerNight.toLocaleString("en-IN")} / night</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Nights</span>
              <span>{nights}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 pt-1 border-t border-gray-200">
              <span>Estimated Total</span>
              <span>₹{estimatedTotal.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
            >
              {mutation.isPending ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}