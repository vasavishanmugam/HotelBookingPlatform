using Auth.API.DTOs;
using Auth.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Caching.Distributed;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Auth.API.Data;
using Microsoft.EntityFrameworkCore;

namespace Auth.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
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
}
