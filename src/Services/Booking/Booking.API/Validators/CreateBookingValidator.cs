using Booking.API.DTOs;
using FluentValidation;

namespace Booking.API.Validators;

public class CreateBookingValidator : AbstractValidator<CreateBookingDto>
{
    public CreateBookingValidator()
    {
        RuleFor(x => x.RoomId)
            .GreaterThan(0)
            .WithMessage("RoomId must be greater than 0.");
        
        RuleFor(x => x.CheckInDate)
            .Must(date => date.Date >= DateTime.UtcNow.Date)
            .WithMessage("Check-in date cannot be in the past.");
        
        RuleFor(x => x.CheckOutDate)
        .GreaterThan(x => x.CheckInDate)
        .WithMessage("Check-out date must be after check-in date");
    }
}