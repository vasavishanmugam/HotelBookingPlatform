using Booking.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Booking.API.Data;

public class BookingDbContext : DbContext
{
    public BookingDbContext(DbContextOptions<BookingDbContext> options) : base(options) { }

    public DbSet<Models.Booking> Bookings => Set<Models.Booking>();

    public DbSet<RoomServiceOrder> RoomServiceOrders => Set<RoomServiceOrder>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.Entity<Models.Booking>().Property(b => b.TotalPrice).HasPrecision(18,2);
        modelBuilder.Entity<RoomServiceOrder>().Property(r => r.Price).HasPrecision(18, 2);
    }
}