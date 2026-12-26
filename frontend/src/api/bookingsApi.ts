import axiosClient from "./axiosClient";
import type { Booking, BookingBill, CreateBookingRequest } from "../types/booking";
import type { RoomServiceOrder } from "../types/booking";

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

export async function getAllRoomServiceOrders(): Promise<RoomServiceOrder[]> {
  const res = await axiosClient.get<RoomServiceOrder[]>("/bookings/room-service/all");
  return res.data;
}

export async function updateRoomServiceStatus(
  bookingId: number,
  orderId: number,
  status: "Pending" | "Preparing" | "Delivered"
): Promise<RoomServiceOrder> {
  const res = await axiosClient.patch<RoomServiceOrder>(
    `/bookings/${bookingId}/room-service/${orderId}/status`,
    { status }
  );
  return res.data;
}

export async function getBookedRoomIds(checkIn: string, checkOut: string): Promise<number[]> {
  const res = await axiosClient.get<number[]>("/bookings/booked-rooms", {
    params: {checkIn, checkOut},
  });
  return res.data;
}

export async function getAllBookings(): Promise<Booking[]> {
  const res = await axiosClient.get<Booking[]>("/bookings/all");
  return res.data;
}
