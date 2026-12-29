import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import axiosClient from "../api/axiosClient";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosClient.post("/auth/forgot-password", { email });
      setSubmitted(true);
      toast.success("Reset link sent (check server logs in dev mode).");
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message ?? "Failed to request reset link."
        : "Something went wrong.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Forgot Password</h1>
      <p className="text-sm text-gray-500 mb-6">
        Enter your registered email and we&apos;ll send a password reset link.
      </p>

      {submitted ? (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
          If an account exists for <strong>{email}</strong>, a reset link has been sent (valid for 15 minutes).
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      )}

      <div className="mt-4 text-center text-sm">
        <Link to="/login" className="text-indigo-600 hover:underline">
          Back to Login
        </Link>
      </div>
    </div>
  );
}
