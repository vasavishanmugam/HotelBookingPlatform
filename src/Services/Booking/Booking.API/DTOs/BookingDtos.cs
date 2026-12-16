namespace Booking.API.DTOs;

public class CreateBookingDto
{
    public int RoomId { get; set; }
    public DateTime CheckInDate { get; set; }
    public DateTime CheckOutDate { get; set; }
}

public record BookingResponseDto(int Id, int RoomId, int UserId, DateTime CheckInDate, DateTime CheckOutDate, decimal TotalPrice, string Status);

public record RoomServiceRequestDto(string ItemName, decimal Price);
public record UpdateRoomServiceStatusDto(string Status);
