import axiosClient from "./axiosClient";

export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
}

export async function createPaymentOrder(bookingId: number): Promise<PaymentOrder> {
  const res = await axiosClient.post<PaymentOrder>("/payments/create-order", {
    bookingId,
  });
  return res.data;
}

export async function confirmSandboxPayment(
  orderId: string,
  method: "UPI" | "Card"
): Promise<{ paymentStatus: string; amount: number }> {
  const res = await axiosClient.post("/payments/sandbox-confirm", {
    orderId,
    method,
  });
  return res.data;
}
