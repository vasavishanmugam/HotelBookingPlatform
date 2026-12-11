using System.ComponentModel.DataAnnotations;

namespace Catalog.API.DTOs;

public record CreateRoomDto(
    [Required, MaxLength(10)] string RoomNumber, 
    [Required, MaxLength(30)] string RoomType,
    [Range(100, 100000)] decimal PricePerNight);

public record UpdateRoomDto(
    [Required, MaxLength(10)] string RoomNumber,
    [Required, MaxLength(30)]string RoomType, 
    [Range(100, 100000)]decimal PricePerNight,
    bool IsAvailable);

public record RoomResponseDto(int Id, string RoomNumber, string RoomType, decimal PricePerNight, bool IsAvailable);
