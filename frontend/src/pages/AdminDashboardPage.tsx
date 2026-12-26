import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createRoom,
  deleteRoom,
  getAllRooms,
  updateRoom,
  type SaveRoomRequest,
} from "../api/roomsApi";
import type { Room } from "../types/room";
import AdminRoomServicePanel from "../components/AdminRoomServicePanel";
import axios from "axios";
import AdminBookingsPanel from "../components/AdminBookingsPanel";

const ROOM_TYPES = ["Standard", "Deluxe", "Suite", "Executive Suite"];

const emptyForm: SaveRoomRequest = {
  roomNumber: "",
  roomType: "Deluxe",
  pricePerNight: 2500,
  isAvailable: true,
};

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<SaveRoomRequest>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ["rooms", "all"],
    queryFn: getAllRooms,
  });

  const refreshRooms = () => {
    queryClient.invalidateQueries({ queryKey: ["rooms"] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload: SaveRoomRequest) =>
      editingId ? updateRoom(editingId, payload) : createRoom(payload),
    onSuccess: () => {
      refreshRooms();
      setSuccess(editingId ? "Room updated successfully." : "Room created successfully.");
      setError("");
      setForm(emptyForm);
      setEditingId(null);
    },
    onError: (err: unknown) => {
      setSuccess("");
      if (axios.isAxiosError(err)) {
        const errors = err.response?.data?.errors;
        if (errors) {
          setError(Object.values(errors).flat().join(" "));
          return;
        }
        setError(
          err.response?.data?.message ||
            err.response?.data?.detail ||
            "Failed to save room. Check inputs and Admin permissions."
        );
      } else {
        setError("Failed to save room. Check inputs and Admin permissions.");
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteRoom(id),
    onSuccess: () => {
      refreshRooms();
      setSuccess("Room deleted successfully.");
      setError("");
    },
    onError: () => {
      setError("Failed to delete room.");
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    saveMutation.mutate({
      ...form,
      roomNumber: form.roomNumber.trim(),
      pricePerNight: Number(form.pricePerNight),
    });
  };

  const handleEdit = (room: Room) => {
    setEditingId(room.id);
    setForm({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      pricePerNight: room.pricePerNight,
      isAvailable: room.isAvailable,
    });
    setError("");
    setSuccess("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const availableCount = rooms.filter((r) => r.isAvailable).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-600">Manage hotel rooms, pricing, and availability</p>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 uppercase font-medium">Total Rooms</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{rooms.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 uppercase font-medium">Available</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{availableCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 uppercase font-medium">Unavailable</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{rooms.length - availableCount}</p>
        </div>
      </div>

      {/* Add / Edit Form */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            {editingId ? `Edit Room #${editingId}` : "Add New Room"}
          </h2>
          {editingId && (
            <button
              onClick={handleCancelEdit}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" /> Cancel Edit
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Room Number</label>
            <input
              type="text"
              required
              maxLength={10}
              value={form.roomNumber}
              onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
              placeholder="e.g., 301"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Room Type</label>
            <select
              value={form.roomType}
              onChange={(e) => setForm({ ...form, roomType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              {ROOM_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Price / Night (₹)</label>
            <input
              type="number"
              required
              min={1}
              max={100000}
              value={form.pricePerNight}
              onChange={(e) => setForm({ ...form, pricePerNight: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          <label className="flex items-center gap-2 py-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              className="w-4 h-4 accent-indigo-600"
            />
            Available
          </label>

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="flex items-center justify-center gap-1 bg-indigo-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {saveMutation.isPending
              ? "Saving..."
              : editingId
              ? "Update Room"
              : "Add Room"}
          </button>
        </form>
      </div>

      {/* Rooms Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading rooms...</div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Room #</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Price / Night</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rooms.map((room) => (
                <tr key={room.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{room.id}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">{room.roomNumber}</td>
                  <td className="px-4 py-3 text-gray-700">{room.roomType}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    ₹{room.pricePerNight.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                        room.isAvailable
                          ? "bg-green-50 text-green-700 border border-green-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}
                    >
                      {room.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => handleEdit(room)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete Room ${room.roomNumber}?`)) {
                          deleteMutation.mutate(room.id);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <AdminBookingsPanel />
      <AdminRoomServicePanel />

    </div>
  );
}
