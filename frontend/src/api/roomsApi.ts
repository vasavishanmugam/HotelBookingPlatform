import axiosClient from "./axiosClient";
import type { PagedResult, Room, RoomQueryParams } from "../types/room";

export interface SaveRoomRequest {
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  isAvailable: boolean;
}

export async function searchRooms(params: RoomQueryParams): Promise<PagedResult<Room>> {
  const cleanParams: Record<string, string | number | boolean> = {
    pageNumber: params.pageNumber,
    pageSize: params.pageSize,
  };

  if (params.roomType) cleanParams.roomType = params.roomType;
  if (params.minPrice !== undefined) cleanParams.minPrice = params.minPrice;
  if (params.maxPrice !== undefined) cleanParams.maxPrice = params.maxPrice;
  if (params.isAvailable !== undefined) cleanParams.isAvailable = params.isAvailable;
  if (params.sortBy) cleanParams.sortBy = params.sortBy;

  const res = await axiosClient.get<PagedResult<Room>>("/rooms/search", {
    params: cleanParams,
  });
  return res.data;
}

export async function getAllRooms(): Promise<Room[]> {
  const res = await axiosClient.get<Room[]>("/rooms");
  return res.data;
}

export async function createRoom(data: SaveRoomRequest): Promise<Room> {
  const res = await axiosClient.post<Room>("/rooms", data);
  return res.data;
}

export async function updateRoom(id: number, data: SaveRoomRequest): Promise<Room> {
  const res = await axiosClient.put<Room>(`/rooms/${id}`, data);
  return res.data;
}

export async function deleteRoom(id: number): Promise<void> {
  await axiosClient.delete(`/rooms/${id}`);
}
