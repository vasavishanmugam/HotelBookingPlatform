using System.Text.Json;
using Catalog.API.Data;
using Catalog.API.DTOs;
using Catalog.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;

namespace Catalog.API.Services;

public class RoomService: IRoomService
{
    private readonly CatalogDbContext _db;
    private readonly IDistributedCache _cache;
    private readonly ILogger<RoomService> _logger;
    private const string RoomsCacheKey = "all_rooms";

    public RoomService(CatalogDbContext db, IDistributedCache cache, ILogger<RoomService> logger)
    {
        _db = db;
        _cache = cache;
        _logger = logger;
    }

public async Task<List<RoomResponseDto>> GetAllAsync()
    {
        // 1. Check Redis first
        var cachedJson = await _cache.GetStringAsync(RoomsCacheKey);
        if (!string.IsNullOrEmpty(cachedJson))
        {
            _logger.LogInformation("--> Cache HIT: Rooms fetched from REDIS");
            return JsonSerializer.Deserialize<List<RoomResponseDto>>(cachedJson)!;
        }

        // 2. Cache MISS -> Fetch from SQL Server
        _logger.LogInformation("--> Cache MISS: Rooms fetched from SQL SERVER");
        var rooms = await _db.Rooms
            .AsNoTracking()
            .Select(r => new RoomResponseDto(r.Id, r.RoomNumber, r.RoomType, r.PricePerNight, r.IsAvailable))
            .ToListAsync();

        // 3. Save in Redis for 2 minutes
        var options = new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(2)
        };
        await _cache.SetStringAsync(RoomsCacheKey, JsonSerializer.Serialize(rooms), options);

        return rooms;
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
        await _cache.RemoveAsync(RoomsCacheKey); // Clear old cache.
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
        await _cache.RemoveAsync(RoomsCacheKey); // Clear old cache

        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var room = await _db.Rooms.FindAsync(id);
        if (room is null) return false;

        _db.Rooms.Remove(room);
        await _db.SaveChangesAsync();
        await _cache.RemoveAsync(RoomsCacheKey);
        return true;
    }
}
