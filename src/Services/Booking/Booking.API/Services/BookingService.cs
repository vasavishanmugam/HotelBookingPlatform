using Booking.API.Data;
using Booking.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace Booking.API.Services;

public class BookingService
{
    private readonly BookingDbContext _db;

    public BookingService(BookingDbContext db)
    {
        _db = db;
    }

    public async Task<(bool Success, String Message, BookingResponseDto? Data)> CreateBookingAsync(int UserId, CreateBookingDto dto)
    {
        if (dto.CheckOutDate.Date <= dto.CheckInDate.Date)
            return (false, "Check-out date must be after check-in date.", null);
        
        // Date Overlap check
        var isAlreadyBooked = await _db.Bookings.AnyAsync(b =>
            b.RoomId == dto.RoomId &&
            b.Status == "Confirmed" &&
            b.CheckInDate < dto.CheckInDate.Date &&
            b.CheckOutDate > dto.CheckInDate.Date);
    
        if (isAlreadyBooked)
            return (false, "Room is already booked for the selected dates.", null);

        var nights = (dto.CheckOutDate.Date - dto.CheckInDate.Date).Days;
        var booking = new Models.Booking
        {
            RoomId = dto.RoomId,
            UserId = UserId,
            CheckInDate = dto.CheckInDate.Date,
            CheckOutDate = dto.CheckOutDate.Date,
            TotalPrice = nights * dto.PricePerNight,
            Status = "Confirmed"
        };

        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync();

        var response = new BookingResponseDto(
            booking.Id, booking.RoomId, booking.UserId,
            booking.CheckInDate, booking.CheckOutDate, booking.TotalPrice, booking.Status);
        
        return (true, "Booking Confirmed", response);
    } 

    public async Task<List<BookingResponseDto>> GetMyBookingsAsync(int userId)
    {
        return await _db.Bookings
            .AsNoTracking()
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.Id)
            .Select(b => new BookingResponseDto(
                b.Id, b.RoomId, b.UserId, b.CheckInDate, b.CheckOutDate, b.TotalPrice, b.Status))
            .ToListAsync();
    }

    public async Task<bool> CancelBookingAsync(int bookingId, int userId)
    {
        var booking = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId && b.UserId == userId);
        if (booking is null) return false;

        booking.Status = "Cancelled";
        await _db.SaveChangesAsync();
        return true;
    }
}