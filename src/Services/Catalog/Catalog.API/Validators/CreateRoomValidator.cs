using Catalog.API.DTOs;
using FluentValidation;

namespace Catalog.API.Validators;

public class CreateRoomValidator : AbstractValidator<CreateRoomDto>
{
    private static readonly string[] AllowedRoomTypes = ["Standard", "Deluxe", "Suite", "Executive Suite"];

    public CreateRoomValidator()
    {
        RuleFor(x => x.RoomNumber)
            .NotEmpty().WithMessage("Room number is required.")
            .MaximumLength(10).WithMessage("Room number cannot exceed 10 characters.");
        
        RuleFor(x => x.RoomType)
            .NotEmpty().WithMessage("Room type is required.")
            .Must(type => AllowedRoomTypes.Contains(type, StringComparer.OrdinalIgnoreCase))
            .WithMessage($"RoomType must be one of: {string.Join(", ", AllowedRoomTypes)}.");
        
        RuleFor(x => x.PricePerNight)
            .GreaterThan(0).WithMessage("Price per night must be greater than 0.")
            .LessThanOrEqualTo(100000).WithMessage("Price per night cannot exceed 100,000.");
    }
}