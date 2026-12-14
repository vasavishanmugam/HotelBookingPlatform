namespace Booking.API.Clients;

public interface ICatalogClient
{
    Task<CatalogRoomDto> GetRoomByIdAsync(int RoomId);
}