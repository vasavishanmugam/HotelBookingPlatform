using Booking.API.Clients;
using Booking.API.Data;
using Booking.API.DTOs;
using Booking.API.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Moq;

namespace Booking.API.Tests;

public class BookingServiceTests
{
    private static BookingDbContext CreateInMemoryDbContext()
    {
        var options = new DbContextOptionsBuilder<BookingDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            // InMemory DB transactions support pannadhu; BeginTransactionAsync ignore panna indha line:
            .ConfigureWarnings(w => w.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;
        
        return new BookingDbContext(options);
    }

    [Fact]
    public async Task CreateBookingAsync_ValidRoom_ReturnsConfirmedWithCalculatedTotalPrice()
    {
        // Arrange
        await using var context = CreateInMemoryDbContext();
        var catalogMock = new Mock<ICatalogClient>();
        catalogMock.Setup(c => c.GetRoomByIdAsync(1))
            .ReturnsAsync(new CatalogRoomDto
            {
                Id = 1,
                RoomNumber = "101",
                RoomType = "Deluxe",
                PricePerNight = 2500m,
                IsAvailable = true
            });

        var service =new BookingService(context, catalogMock.Object);
        var dto = new CreateBookingDto
        {
            RoomId = 1,
            CheckInDate = new DateTime(2027, 2, 10),
            CheckOutDate = new DateTime(2027, 2, 12) // 2 nights
        };
    
        // Act
        var result = await service.CreateBookingAsync(userId: 1, dto);

        // Assert
        Assert.True(result.Success);
        Assert.NotNull(result.Data);
        Assert.Equal(5000m, result.Data.TotalPrice);
        Assert.Equal("Confirmed", result.Data.Status);
    }

    [Fact]
    public async Task CreateBookingAsync_RoomNotFound_ReturnsFailure()
    {
        // Arrange
        await using var context = CreateInMemoryDbContext();
        var catalogMock = new Mock<ICatalogClient>();
        catalogMock.Setup(c => c.GetRoomByIdAsync(999))
            .ReturnsAsync((CatalogRoomDto?)null);

        var service = new BookingService(context, catalogMock.Object);
        var dto = new CreateBookingDto
        {
            RoomId = 999,
            CheckInDate = new DateTime(2027, 2, 10),
            CheckOutDate = new DateTime(2027, 2, 12)
        };

        // Act
        var result = await service.CreateBookingAsync(userId: 1, dto);

        // Assert
        Assert.False(result.Success);
        Assert.Contains("not found", result.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task CreateBookingAsync_RoomUnavailable_ReturnsFailure()
    {
        // Arrange
        await using var context = CreateInMemoryDbContext();
        var catalogMock = new Mock<ICatalogClient>();
        catalogMock.Setup(c => c.GetRoomByIdAsync(1))
            .ReturnsAsync(new CatalogRoomDto
            {
                Id = 1,
                PricePerNight = 2500m,
                IsAvailable = false
            });

        var service = new BookingService(context, catalogMock.Object);
        var dto = new CreateBookingDto
        {
            RoomId = 1,
            CheckInDate = new DateTime(2027, 2, 10),
            CheckOutDate = new DateTime(2027, 2, 12)
        };

        // Act
        var result = await service.CreateBookingAsync(userId: 1, dto);

        // Assert
        Assert.False(result.Success);
        Assert.Contains("unavailable", result.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task CreateBookingAsync_OverlappingDates_ReturnsFailure()
    {
        // Arrange
        await using var context = CreateInMemoryDbContext();
        context.Bookings.Add(new Booking.API.Models.Booking
        {
            UserId = 1,
            RoomId = 1,
            CheckInDate = new DateTime(2027, 3, 10),
            CheckOutDate = new DateTime(2027, 3, 13),
            TotalPrice = 7500m,
            Status = "Confirmed"
        });
        await context.SaveChangesAsync();

        var catalogMock = new Mock<ICatalogClient>();
        catalogMock.Setup(c => c.GetRoomByIdAsync(1))
            .ReturnsAsync(new CatalogRoomDto { Id = 1, PricePerNight = 2500m, IsAvailable = true });

        var service = new BookingService(context, catalogMock.Object);
        var dto = new CreateBookingDto
        {
            RoomId = 1,
            CheckInDate = new DateTime(2027, 3, 11),
            CheckOutDate = new DateTime(2027, 3, 14) // Overlaps!
        };

        // Act
        var result = await service.CreateBookingAsync(userId: 2, dto);

        // Assert
        Assert.False(result.Success);
        Assert.Contains("already booked", result.Message, StringComparison.OrdinalIgnoreCase);
    }
}