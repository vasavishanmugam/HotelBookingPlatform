using System.Security.Claims;
using Booking.API.Data;
using Booking.API.DTOs;
using Booking.API.Services;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Booking.API.Hubs;
using Microsoft.AspNetCore.SignalR;
using Hotel.Contracts;
using MassTransit;

namespace Booking.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly IBookingService _bookingService;
    private readonly IValidator<CreateBookingDto> _validator;

    public BookingsController(IBookingService bookingService, IValidator<CreateBookingDto> validator)
    {
        _bookingService = bookingService;
        _validator = validator;
    }

    private int GetCurrentUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBookingDto dto, [FromServices] IHubContext<RoomServiceHub> hub)
    {
        var validationResult = await _validator.ValidateAsync(dto);
        if (!validationResult.IsValid)
            return ValidationProblem(new ValidationProblemDetails(validationResult.ToDictionary()));

        var (success, message, data) = await _bookingService.CreateBookingAsync(GetCurrentUserId(), dto);
        if (!success) return BadRequest(new { message });

        await hub.Clients.All.SendAsync("RoomServiceUpdated", new {bookingId = data!.Id, orderId = 0, status = "Booked"});

        return Ok(data);
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyBookings()
    {
        var bookings = await _bookingService.GetMyBookingsAsync(GetCurrentUserId());
        return Ok(bookings);
    }

    [HttpPatch("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id, [FromServices] IHubContext<RoomServiceHub> hub)
    {
        var cancelled = await _bookingService.CancelBookingAsync(id, GetCurrentUserId());
        if (cancelled)
            await hub.Clients.All.SendAsync("RoomServiceUpdated", new {bookingId = id, orderId = 0, status = "Cancelled"});
        return cancelled ? NoContent() : NotFound();
    }

    [HttpPost("{id:int}/room-service")]
    public async Task<IActionResult> OrderRoomService(
        int id,
        [FromBody] RoomServiceRequestDto dto,
        [FromServices] BookingDbContext context,
        IHubContext<RoomServiceHub> hub,
        [FromServices] IPublishEndpoint publishEndpoint)
    {
        if (string.IsNullOrWhiteSpace(dto.ItemName) || dto.Price <= 0)
            return BadRequest(new { message = "Valid item name and positive price required." });

        var booking = await context.Bookings.FirstOrDefaultAsync(b => b.Id == id && b.UserId == GetCurrentUserId());
        if (booking is null || booking.Status == "Cancelled")
            return NotFound(new { message = "Active booking not found." });

        var order = new Models.RoomServiceOrder
        {
            BookingId = booking.Id,
            ItemName = dto.ItemName.Trim(),
            Price = dto.Price,
            Status = "Pending"
        };

        context.RoomServiceOrders.Add(order);
        booking.TotalPrice += dto.Price;
        booking.PaymentStatus = "Pending";
        await context.SaveChangesAsync();
        await hub.Clients.All.SendAsync("RoomServiceUpdated", new { bookingId = booking.Id, orderId = order.Id, status = order.Status });
        await publishEndpoint.Publish(new RoomServiceOrderedEvent(
            order.Id,
            booking.Id,
            order.ItemName,
            order.Price,
            DateTime.UtcNow));

        return Ok(new { order, updatedTotalPrice = booking.TotalPrice });
    }

    [HttpGet("{id:int}/bill")]
    public async Task<IActionResult> GetBill(int id, [FromServices] BookingDbContext context)
    {
        var booking = await context.Bookings
            .AsNoTracking()
            .Include(b => b.RoomServiceOrders)
            .FirstOrDefaultAsync(b => b.Id == id && b.UserId == GetCurrentUserId());

        if (booking is null) return NotFound();

        return Ok(new
        {
            booking.Id,
            booking.RoomId,
            booking.TotalPrice,
            booking.PaymentStatus,
            RoomServiceOrders = booking.RoomServiceOrders
        });
    }

    [Authorize(Roles = "Admin")]
    [HttpPatch("{id:int}/room-service/{orderId:int}/status")]
    public async Task<IActionResult> UpdateRoomServiceStatus(
        int id, int orderId,
        [FromBody] UpdateRoomServiceStatusDto dto,
        [FromServices] BookingDbContext context,
        IHubContext<RoomServiceHub> hub)
    {
        var order = await context.RoomServiceOrders.FirstOrDefaultAsync(o => o.Id == orderId && o.BookingId == id);
        if (order is null) return NotFound();

        order.Status = dto.Status;
        await context.SaveChangesAsync();
                await hub.Clients.All.SendAsync("RoomServiceUpdated", new { bookingId = id, orderId = order.Id, status = order.Status });
        return Ok(order);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("room-service/all")]
    public async Task<IActionResult> GetAllRoomServiceOrders([FromServices] BookingDbContext context)
    {
        var orders = await context.RoomServiceOrders
            .AsNoTracking()
            .Where(o => context.Bookings.Any(b => b.Id == o.BookingId && b.Status != "Cancelled"))
            .OrderByDescending(o => o.Id)
            .ToListAsync();
        return Ok(orders);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("all")]
    public async Task<IActionResult> GetAllBookings([FromServices] BookingDbContext context)
    {
        var bookings = await context.Bookings
            .AsNoTracking()
            .OrderByDescending(b => b.Id)
            .ToListAsync();
        return Ok(bookings);
    }

        [AllowAnonymous]
    [HttpGet("booked-rooms")]
    public async Task<IActionResult> GetBookedRooms([FromQuery] DateTime? checkIn, [FromQuery] DateTime? checkOut, [FromServices] BookingDbContext context)
    {
        var start = (checkIn ?? DateTime.UtcNow).Date;
        var end = (checkOut ?? start.AddDays(1)).Date;

        if (end <= start)
            end = start.AddDays(1);
        
        var bookRoomsIds = await context.Bookings
            .AsNoTracking()
            .Where(b =>
                b.Status != "Cancelled" && 
                start < b.CheckOutDate.Date &&
                end > b.CheckInDate.Date)
            .Select(b => b.RoomId)
            .Distinct()
            .ToListAsync();
        
        return Ok(bookRoomsIds);
    }
}