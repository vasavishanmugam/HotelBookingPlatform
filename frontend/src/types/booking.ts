export interface Booking {
  id: number;
  roomId: number;
  userId: number;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: string;
  paymentStatus?: string;
  createdAt?: string;
}

export interface CreateBookingRequest {
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
}

export interface RoomServiceOrder {
  id: number;
  bookingId: number;
  itemName: string;
  price: number;
  status: string;
  orderedAt?: string;
}

export interface BookingBill {
  id: number;
  roomId: number;
  totalPrice: number;
  paymentStatus: string;
  roomServiceOrders: RoomServiceOrder[];
}
