using Catalog.API.DTOs;

namespace Catalog.API.Services;

public interface IRoomService
{
    Task<List<RoomResponseDto>> GetAllAsync();
    Task<RoomResponseDto?> GetByIdAsync(int id);
    Task<RoomResponseDto> CreateAsync(CreateRoomDto dto);
    Task<bool> UpdateAsync(int id, UpdateRoomDto dto);
    Task<bool> DeleteAsync(int id);
    Task<PagedResult<RoomResponseDto>> SearchRoomsAsync(RoomQueryParams query);
}
