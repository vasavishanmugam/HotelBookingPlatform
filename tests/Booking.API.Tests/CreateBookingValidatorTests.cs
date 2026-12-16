using Booking.API.DTOs;
using Booking.API.Validators;

namespace Booking.API.Tests;

public class CreateBookingValidatorTests
{
    private readonly CreateBookingValidator _validator = new();

    [Fact]
    public async Task Validate_ValidDto_IsValid()
    {
        var dto = new CreateBookingDto
        {
            RoomId = 1,
            CheckInDate = DateTime.UtcNow.Date.AddDays(1),
            CheckOutDate = DateTime.UtcNow.Date.AddDays(3)
        };

        var result = await _validator.ValidateAsync(dto);
        Assert.True(result.IsValid);
    }

    [Fact]
    public async Task Validate_PastCheckInAndInvalidRoom_ReturnsErrors()
    {
        var dto = new CreateBookingDto
        {
            RoomId = 0,
            CheckInDate = DateTime.UtcNow.Date.AddDays(-1),
            CheckOutDate = DateTime.UtcNow.Date.AddDays(-2)
        };

        var result = await _validator.ValidateAsync(dto);
        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.PropertyName == "RoomId");
        Assert.Contains(result.Errors, e => e.PropertyName == "CheckInDate");
        Assert.Contains(result.Errors, e => e.PropertyName == "CheckOutDate");
    }
}