import { useEffect, useRef } from "react";
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";

export interface RoomServiceEvent {
  bookingId: number;
  orderId: number;
  status: string;
}

export function useRoomServiceHub(onUpdate: (evt: RoomServiceEvent) => void) {
  const callbackRef = useRef(onUpdate);

  useEffect(() => {
    callbackRef.current = onUpdate;
  }, [onUpdate]);
  
  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
    const hubUrl = apiBase.replace(/\/api\/?$/, "") + "/hubs/room-service";

    const connection = new HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();

    connection.on("RoomServiceUpdated", (evt: RoomServiceEvent) => {
      callbackRef.current(evt);
    });

    connection.start().catch(() => {
      // Ignore transient startup disconnect in React StrictMode
    });

    return () => {
      connection.stop();
    };
  }, []);
}
