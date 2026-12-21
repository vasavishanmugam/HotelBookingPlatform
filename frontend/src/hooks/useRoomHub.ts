import { useEffect } from "react";
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";

export function useRoomHub() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
    const hubUrl = apiBase.replace(/\/api\/?$/, "") + "/hubs/rooms";

    const connection = new HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();

    connection.on("RoomsUpdated", () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    });

    connection.start().catch(() => {
      // Ignore transient startup disconnect in React StrictMode
    });

    return () => {
      connection.stop();
    };
  }, [queryClient]);
}
