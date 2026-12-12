using System.ComponentModel.DataAnnotations;

namespace Auth.API.DTOs;

public record RegisterDto(
    [Required] string FullName,
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password,
    string Role = "Guest"
);

public record LoginDto(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record AuthResponseDto(string Token, string Email, string Role);
