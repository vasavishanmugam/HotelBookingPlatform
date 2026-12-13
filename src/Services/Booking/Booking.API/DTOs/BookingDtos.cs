using System.ComponentModel.DataAnnotations;

namespace Booking.API.DTOs;

public record CreateBookingDto(
    [Range(1, int.MaxValue)] int RoomId,
    [Required] DateTime CheckInDate,
    [Required] DateTime CheckOutDate,
    [Range(100, 100000)] decimal PricePerNight
);

public record BookingResponseDto(
    int Id,
    int RoomId,
    int UserId,
    DateTime CheckInDate,
    DateTime CheckOutDate,
    decimal TotalPrice,
    string Status
);