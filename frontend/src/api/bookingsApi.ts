import axiosClient from "./axiosClient";
import type { Booking, BookingBill, CreateBookingRequest } from "../types/booking";

export async function createBooking(data: CreateBookingRequest): Promise<Booking> {
  const res = await axiosClient.post<Booking>("/bookings", data);
  return res.data;
}

export async function getMyBookings(): Promise<Booking[]> {
  const res = await axiosClient.get<Booking[]>("/bookings/my");
  return res.data;
}

export async function cancelBooking(id: number): Promise<void> {
  await axiosClient.patch(`/bookings/${id}/cancel`);
}

export async function orderRoomService(
  bookingId: number,
  itemName: string,
  price: number
): Promise<{ updatedTotalPrice: number }> {
  const res = await axiosClient.post<{ updatedTotalPrice: number }>(
    `/bookings/${bookingId}/room-service`,
    { itemName, price }
  );
  return res.data;
}

export async function getBookingBill(bookingId: number): Promise<BookingBill> {
  const res = await axiosClient.get<BookingBill>(`/bookings/${bookingId}/bill`);
  return res.data;
}
