using Booking.API.Clients;
using Booking.API.Data;
using Booking.API.DTOs;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace Booking.API.Services;

public class BookingService : IBookingService
{
    private readonly BookingDbContext _context;
    private readonly ICatalogClient _catalogClient;

     public BookingService(BookingDbContext context, ICatalogClient catalogClient)
    {
        _context = context;
        _catalogClient = catalogClient;
    }

        public async Task<(bool Success, string Message, BookingResponseDto? Data)> CreateBookingAsync(int userId, CreateBookingDto dto)
    {
        if (dto.CheckOutDate.Date <= dto.CheckInDate.Date)
            return (false, "Check-out date must be after check-in date.", null);

        // 1. Catalog.API kitta irundhu real room details & price fetch pannurom
        Clients.CatalogRoomDto? room;
        try
        {
            room = await _catalogClient.GetRoomByIdAsync(dto.RoomId);
        }
        catch (InvalidOperationException ex)
        {
            return (false, ex.Message, null);
        }

        if (room is null)
            return (false, $"Room with ID {dto.RoomId} was not found.", null);

        if (!room.IsAvailable)
            return (false, "Room is currently unavailable for booking.", null);

        // 2. Date-overlap check + Save inside Serializable Transaction(Prevent Double Booking!)

        var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        bool isOverlapping = await _context.Bookings.AnyAsync(b =>
            b.RoomId == dto.RoomId &&
            b.Status != "Cancelled" &&
            dto.CheckInDate.Date < b.CheckOutDate.Date &&
            dto.CheckOutDate.Date > b.CheckInDate.Date);

        if (isOverlapping)
            return (false, "Room is already booked for the selected dates.", null);

        // 3. Trusted server-side price calculation
        int nights = (dto.CheckOutDate.Date - dto.CheckInDate.Date).Days;
        decimal totalPrice = nights * room.PricePerNight;

        var booking = new Models.Booking
        {
            UserId = userId,
            RoomId = dto.RoomId,
            CheckInDate = dto.CheckInDate.Date,
            CheckOutDate = dto.CheckOutDate.Date,
            TotalPrice = totalPrice,
            Status = "Confirmed",
            CreatedAt = DateTime.UtcNow
        };

        _context.Bookings.Add(booking);
        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        var response = new BookingResponseDto(
            booking.Id,
            booking.RoomId,
            booking.UserId,
            booking.CheckInDate,
            booking.CheckOutDate,
            booking.TotalPrice,
            booking.Status
        );

        return (true, "Booking confirmed.", response);
    }


    public async Task<List<BookingResponseDto>> GetMyBookingsAsync(int userId)
    {
        return await _context.Bookings
            .AsNoTracking()
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.Id)
            .Select(b => new BookingResponseDto(
                b.Id, b.RoomId, b.UserId, b.CheckInDate, b.CheckOutDate, b.TotalPrice, b.Status))
            .ToListAsync();
    }


        public async Task<bool> CancelBookingAsync(int bookingId, int userId)
    {
        var booking = await _context.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId && b.UserId == userId);
        if (booking is null) return false;

        booking.Status = "Cancelled";
        booking.PaymentStatus = booking.PaymentStatus == "Paid" ? "Refund Pending" : "Cancelled";
        await _context.SaveChangesAsync();
        return true;
    }
}