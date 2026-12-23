using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Booking.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Hotel.Contracts;
using MassTransit;

namespace Booking.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly BookingDbContext _context;
    private readonly IConfiguration _config;

    public PaymentsController(BookingDbContext context, IConfiguration config)
    {
        _context = context;
        _config = config;
    }

    public record CreateOrderDto(int BookingId);
    public record PaymentWehbookDto(string OrderId, string Status);

    [Authorize]
    [HttpPost("create-order")]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var booking = await _context.Bookings.FirstOrDefaultAsync(b => b.Id == dto.BookingId && b.UserId == userId);
        if (booking is null || booking.Status == "Cancelled")
            return NotFound(new {message = "Active booking not found." });

        var orderId = $"order_{Guid.NewGuid():N}"[..16];
        booking.PaymentOrderId = orderId;
        await _context.SaveChangesAsync();

        return Ok(new {orderId, amount = booking.TotalPrice, currency = "INR"});        
    }

    [AllowAnonymous]
    [HttpPost("webhook")]
    public async Task<IActionResult> Webhook([FromBody] PaymentWehbookDto dto,
    [FromHeader(Name = "X-Payment-Signature")] string ? signature,
    [FromServices] IPublishEndpoint publishEndpoint)
    {
        var secret = _config["Payments:WebhookSecret"]!;
        var payload = $"{dto.OrderId}|{dto.Status}";
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));
        var expectedSignature = Convert.ToHexStringLower(hmac.ComputeHash(Encoding.UTF8.GetBytes(payload)));

        if (string.IsNullOrEmpty(signature) || !CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(signature.ToLowerInvariant()),
            Encoding.UTF8.GetBytes(expectedSignature)))
        {
            return Unauthorized(new {message = "Invalid webhook signature."});
        }        

        var booking = await _context.Bookings.FirstOrDefaultAsync(b => b.PaymentOrderId == dto.OrderId);
        if (booking is null) return NotFound(new { message = "Order not found."});

        if (booking.PaymentStatus == "Paid")
            return Ok(new {message = "Already processed (idempotent)."});

        booking.PaymentStatus = dto.Status.Equals("paid", StringComparison.OrdinalIgnoreCase) ? "Paid" : "Failed";
        await _context.SaveChangesAsync();

        if (booking.PaymentStatus == "Paid")
        {
            await publishEndpoint.Publish(new PaymentCompletedEvent(
                booking.Id,
                booking.PaymentOrderId ?? dto.OrderId,
                booking.TotalPrice,
                "Webhook",
                DateTime.UtcNow));
        }

        return Ok(new { booking.Id, booking.PaymentOrderId, booking.PaymentStatus });

    }

    public record SandboxConfirmDto(string OrderId, string Method);

    [Authorize]
    [HttpPost("sandbox-confirm")]
    public async Task<IActionResult> ConfirmSandboxPayment([FromBody] SandboxConfirmDto dto, [FromServices] IPublishEndpoint publishEndpoint)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var booking = await _context.Bookings
            .FirstOrDefaultAsync(b => b.PaymentOrderId == dto.OrderId && b.UserId == userId);

        if (booking is null || booking.Status == "Cancelled")
            return NotFound(new { message = "Active payment order not found." });

        if (booking.PaymentStatus == "Paid")
            return Ok(new { booking.Id, booking.PaymentOrderId, booking.PaymentStatus, message = "Already paid." });

        booking.PaymentStatus = "Paid";
        await _context.SaveChangesAsync();
                await publishEndpoint.Publish(new PaymentCompletedEvent(
            booking.Id,
            booking.PaymentOrderId ?? dto.OrderId,
            booking.TotalPrice,
            dto.Method,
            DateTime.UtcNow));

        return Ok(new
        {
            booking.Id,
            booking.PaymentOrderId,
            booking.PaymentStatus,
            method = dto.Method,
            amount = booking.TotalPrice
        });
    }
}