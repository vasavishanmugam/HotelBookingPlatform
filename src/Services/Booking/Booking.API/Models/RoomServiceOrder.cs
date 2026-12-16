namespace Booking.API.Models;

public class RoomServiceOrder
{
    public int Id { get; set; }
    public int BookingId { get; set; }
    public string ItemName { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, Preparing, Delivered
    public DateTime OrderedAt { get; set; } = DateTime.UtcNow;
}