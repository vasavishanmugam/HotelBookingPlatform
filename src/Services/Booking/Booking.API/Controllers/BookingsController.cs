using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Booking.API.DTOs;
using Booking.API.Services;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Booking.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // All booking endpoints require a logged-in user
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
    public async Task<IActionResult> Create(CreateBookingDto dto)
    {
        var validationResult = await _validator.ValidateAsync(dto);
        if (!validationResult.IsValid)
            return ValidationProblem(new ValidationProblemDetails(validationResult.ToDictionary()));
        var (success, message, data) = await _bookingService.CreateBookingAsync(GetCurrentUserId(), dto);
        return success ? Ok(data) : BadRequest(new { message });
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyBookings()
    {
        return Ok(await _bookingService.GetMyBookingsAsync(GetCurrentUserId()));
    }

    [HttpPatch("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        var cancelled = await _bookingService.CancelBookingAsync(id, GetCurrentUserId());
        return cancelled ? NoContent() : NotFound();
    }
    
}