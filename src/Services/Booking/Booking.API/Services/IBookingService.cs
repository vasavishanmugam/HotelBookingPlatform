using Booking.API.DTOs;

namespace Booking.API.Services;

public interface IBookingService
{
    Task<(bool Success, string Message, BookingResponseDto? Data)> CreateBookingAsync(int userId, CreateBookingDto dto);
    Task<List<BookingResponseDto>> GetMyBookingsAsync(int userId);
    Task<bool> CancelBookingAsync(int bookingId, int userId);
}

