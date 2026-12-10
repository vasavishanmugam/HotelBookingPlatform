namespace Catalog.API.DTOs;

public record CreateRoomDto(string RoomNumber, string RoomType, decimal PricePerNight);

public record UpdateRoomDto(string RoomNumber, string RoomType, decimal PricePerNight, bool IsAvailable);

public record RoomResponseDto(int Id, string RoomNumber, string RoomType, decimal PricePerNight, bool IsAvailable);
