using System.Text;
using System.Text.Json;
using Catalog.API.Data;
using Catalog.API.DTOs;
using Catalog.API.Models;
using Catalog.API.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Logging;
using Moq;

namespace Catalog.API.Tests;

public class RoomServiceCacheTests
{
    private static CatalogDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<CatalogDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new CatalogDbContext(options);
    }

    [Fact]
    public async Task GetAllRoomsAsync_CacheHit_ReturnsCachedDataWithoutDb()
    {
        await using var db = CreateDb(); // DB empty-a irukku!
        var cachedRooms = new List<RoomResponseDto>
        {
            new(1, "101", "Deluxe", 2500m, true)
        };
        var bytes = Encoding.UTF8.GetBytes(JsonSerializer.Serialize(cachedRooms));

        var cacheMock = new Mock<IDistributedCache>();
        cacheMock.Setup(c => c.GetAsync("all_rooms", It.IsAny<CancellationToken>()))
            .ReturnsAsync(bytes);

        var service = new RoomService(db, cacheMock.Object, Mock.Of<ILogger<RoomService>>());
        var result = await service.GetAllAsync();

        Assert.Single(result);
        Assert.Equal("101", result[0].RoomNumber);
    }

    [Fact]
    public async Task GetAllRoomsAsync_CacheMiss_FetchesDbAndWritesToCache()
    {
        await using var db = CreateDb();
        db.Rooms.Add(new Room { RoomNumber = "201", RoomType = "Suite", PricePerNight = 5000m, IsAvailable = true });
        await db.SaveChangesAsync();

        var cacheMock = new Mock<IDistributedCache>();
        cacheMock.Setup(c => c.GetAsync("all_rooms", It.IsAny<CancellationToken>()))
            .ReturnsAsync((byte[]?)null);

        var service = new RoomService(db, cacheMock.Object, Mock.Of<ILogger<RoomService>>());
        var result = await service.GetAllAsync();

        Assert.Single(result);
        cacheMock.Verify(c => c.SetAsync(
            "all_rooms",
            It.IsAny<byte[]>(),
            It.IsAny<DistributedCacheEntryOptions>(),
            It.IsAny<CancellationToken>()), Times.Once);
    }
}