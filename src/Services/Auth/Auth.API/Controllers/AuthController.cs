using Auth.API.DTOs;
using Auth.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Caching.Distributed;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Auth.API.Data;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using Microsoft.Extensions.Caching.Distributed;

namespace Auth.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    public record ForgotPasswordDto(string Email);
    public record ResetPasswordDto(string Token, string NewPassword);
    private readonly AuthService _authService;
    private readonly IDistributedCache _cache;

    public AuthController(AuthService authService, IDistributedCache cache)
    {
        _authService = authService;
        _cache = cache;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var (success, message) = await _authService.RegisterAsync(dto);
        return success ? Ok(new { message }) : BadRequest(new { message });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var result = await _authService.LoginAsync(dto);
        return result is null ? Unauthorized(new { message = "Invalid email or password." }) : Ok(result);
    }

        [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var token = Request.Headers.Authorization.ToString().Replace("Bearer ", "", StringComparison.OrdinalIgnoreCase).Trim();
        if (string.IsNullOrEmpty(token)) return BadRequest();

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);
        var remaining = jwt.ValidTo - DateTime.UtcNow;

        await _cache.SetStringAsync($"revoked:{token}", "true", new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = remaining > TimeSpan.Zero ? remaining : TimeSpan.FromMinutes(1)
        });

        return Ok(new { message = "Logged out successfully. Token revoked." });
    }

    public record updateProfileDto(string FullName);

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetProfile([FromServices] AuthDbContext context)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
        if (user is null) return NotFound();

        return Ok(new {userId, user.FullName, user.Email, user.Role});
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<IActionResult> UpdateProfile(
        [FromBody] updateProfileDto dto,
        [FromServices] AuthDbContext context
    )
    {
        if (string.IsNullOrWhiteSpace(dto.FullName) || dto.FullName.Trim().Length < 2)
            return BadRequest(new { message = "ull name must be at least 2 characters."});
        
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user is null) return NotFound();

        user.FullName = dto.FullName.Trim();
        await context.SaveChangesAsync();

        return Ok(new {user.Id, user.FullName, user.Email, user.Role});
    }

    [AllowAnonymous]
    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(
        [FromBody] ForgotPasswordDto dto,
        [FromServices] AuthDbContext context,
        [FromServices] IDistributedCache cache,
        [FromServices] IConfiguration config,
        [FromServices] ILogger<AuthController> logger)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var user = await context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == email);

        if (user is not null)
        {
            var token = Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(32));
            await cache.SetStringAsync(
                $"pwdreset:{token}",
                email,
                new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(15) });

            var frontendUrl = (config["FrontendUrl"] ?? "http://localhost:5173").TrimEnd('/');
            var resetLink = $"{frontendUrl}/reset-password?token={token}";

            // Simulated email dispatch (₹0 budget — swap with SMTP/Resend in v2)
            logger.LogInformation("[PASSWORD RESET LINK] To: {Email} | Link: {Link} (expires in 15 min)", email, resetLink);
        }

        // Generic response prevents user enumeration
        return Ok(new { message = "If an account exists for that email, a password reset link has been sent." });
    }

    [AllowAnonymous]
    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(
        [FromBody] ResetPasswordDto dto,
        [FromServices] AuthDbContext context,
        [FromServices] IDistributedCache cache)
    {
        if (string.IsNullOrWhiteSpace(dto.Token))
            return BadRequest(new { message = "Reset token is missing." });

        if (string.IsNullOrWhiteSpace(dto.NewPassword) || dto.NewPassword.Length < 6)
            return BadRequest(new { message = "Password must be at least 6 characters." });

        var email = await cache.GetStringAsync($"pwdreset:{dto.Token}");
        if (string.IsNullOrEmpty(email))
            return BadRequest(new { message = "Invalid or expired reset link." });

        var user = await context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == email);
        if (user is null)
            return BadRequest(new { message = "Invalid or expired reset link." });

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        await context.SaveChangesAsync();
        await cache.RemoveAsync($"pwdreset:{dto.Token}");

        return Ok(new { message = "Password reset successful. Please log in with your new password." });
    }
}
