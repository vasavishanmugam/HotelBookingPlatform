namespace Booking.API.Models;

public class Booking
{
    public int Id { get; set; }
    public int RoomId { get; set; }
    public int UserId { get; set; }
    public DateTime CheckInDate { get; set; }
    public DateTime CheckOutDate { get; set; }
    public decimal TotalPrice { get; set; }
    public string Status { get; set; } = "Confirmed"; // "Confirmed" or "Cancelled"
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string PaymentStatus { get; set; } = "Pending"; // Pending, Paid, Failed
    public string? PaymentOrderId { get; set; }
    public List<RoomServiceOrder> RoomServiceOrders { get; set; } = [];

}
