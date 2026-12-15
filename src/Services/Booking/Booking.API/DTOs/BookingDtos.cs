using System.ComponentModel.DataAnnotations;

namespace Booking.API.DTOs;

public class CreateBookingDto
{
    public int RoomId { get; set; }
    public DateTime CheckInDate { get; set; }
    public DateTime CheckOutDate { get; set; }
}

public record BookingResponseDto(
    int Id,
    int RoomId,
    int UserId,
    DateTime CheckInDate,
    DateTime CheckOutDate,
    decimal TotalPrice,
    string Status
);