import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, CreditCard, Smartphone, X } from "lucide-react";
import { confirmSandboxPayment, createPaymentOrder } from "../api/paymentsApi";
import axios from "axios";

interface Props {
  bookingId: number;
  amount: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PaymentModal({ bookingId, amount, onClose, onSuccess }: Props) {
  const [method, setMethod] = useState<"UPI" | "Card">("UPI");
  const [upiId, setUpiId] = useState("success@upi");
  const [cardLast4, setCardLast4] = useState("4242");
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState("");

  const payMutation = useMutation({
    mutationFn: async () => {
      const order = await createPaymentOrder(bookingId);
      return confirmSandboxPayment(order.orderId, method);
    },
    onSuccess: () => {
      setPaid(true);
      onSuccess();
      setTimeout(onClose, 1200);
    },
    onError: (err: unknown) => {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(msg || "Payment failed. Please try again.");
    },
  });

  const handlePay = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    payMutation.mutate();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            Complete Payment · Booking #{bookingId}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {paid ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
            <p className="text-lg font-bold text-gray-900">Payment Successful!</p>
            <p className="text-sm text-gray-500 mt-1">
              ₹{amount.toLocaleString("en-IN")} received via {method} (Sandbox)
            </p>
          </div>
        ) : (
          <form onSubmit={handlePay} className="space-y-4">
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 flex justify-between items-center">
              <span className="text-sm text-indigo-800 font-medium">Amount Payable</span>
              <span className="text-xl font-bold text-indigo-900">
                ₹{amount.toLocaleString("en-IN")}
              </span>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Method Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMethod("UPI")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition ${
                  method === "UPI"
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
              >
                <Smartphone className="w-4 h-4" /> UPI
              </button>
              <button
                type="button"
                onClick={() => setMethod("Card")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition ${
                  method === "Card"
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
              >
                <CreditCard className="w-4 h-4" /> Card
              </button>
            </div>

            {method === "UPI" ? (
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Test UPI ID
                </label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Test Card (Last 4 Digits — Sandbox Only)
                </label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  No real card number or CVV is stored (PCI-DSS safe sandbox mode).
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={payMutation.isPending}
              className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition"
            >
              {payMutation.isPending
                ? "Processing..."
                : `Pay ₹${amount.toLocaleString("en-IN")} (${method})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}