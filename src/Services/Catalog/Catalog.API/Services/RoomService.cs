using Catalog.API.Data;
using Catalog.API.DTOs;
using Catalog.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Catalog.API.Services;

public class RoomService: IRoomService
{
    private readonly CatalogDbContext _db;

    public RoomService(CatalogDbContext db)
    {
        _db = db;
    }

    public async Task<List<RoomResponseDto>> GetAllAsync()
    {
        return await _db.Rooms
            .AsNoTracking()
            .Select(r => new RoomResponseDto(r.Id, r.RoomNumber, r.RoomType, r.PricePerNight, r.IsAvailable))
            .ToListAsync();
    }

    public async Task<RoomResponseDto?> GetByIdAsync(int id)
    {
        var r = await _db.Rooms.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        return r is null ? null : new RoomResponseDto(r.Id, r.RoomNumber, r.RoomType, r.PricePerNight, r.IsAvailable);
    }

    public async Task<RoomResponseDto> CreateAsync(CreateRoomDto dto)
    {
        var room = new Room
        {
            RoomNumber = dto.RoomNumber,
            RoomType = dto.RoomType,
            PricePerNight = dto.PricePerNight,
            IsAvailable = true
        };

        _db.Rooms.Add(room);
        await _db.SaveChangesAsync();
        return new RoomResponseDto(room.Id, room.RoomNumber, room.RoomType, room.PricePerNight, room.IsAvailable);
    }

    public async Task<bool> UpdateAsync(int id, UpdateRoomDto dto)
    {
        var room = await _db.Rooms.FindAsync(id);
        if (room is null) return false;

        room.RoomNumber = dto.RoomNumber;
        room.RoomType = dto.RoomType;
        room.PricePerNight = dto.PricePerNight;
        room.IsAvailable = dto.IsAvailable;

        await _db.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var room = await _db.Rooms.FindAsync(id);
        if (room is null) return false;

        _db.Rooms.Remove(room);
        await _db.SaveChangesAsync();
        return true;
    }
}
