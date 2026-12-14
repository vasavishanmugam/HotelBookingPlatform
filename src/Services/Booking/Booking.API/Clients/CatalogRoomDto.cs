namespace Booking.API.Clients;

public class CatalogRoomDto
{
    public int Id {get; set;}
    public string RoomNumber {get; set;} = string.Empty;
    public string RoomType {get;set;} = string.Empty;
    public decimal PricePerNight {get; set;}
    public bool IsAvailable {get; set;}
}