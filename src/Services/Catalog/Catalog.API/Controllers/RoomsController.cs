using Catalog.API.Data;
using Catalog.API.DTOs;
using Catalog.API.Models;
using Catalog.API.Services;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Catalog.API.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace Catalog.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RoomsController : ControllerBase
{
    private readonly IRoomService _roomService;
    private readonly IValidator<CreateRoomDto> _createValidator;

    public RoomsController(IRoomService roomService, IValidator<CreateRoomDto> createValidator)
    {
        _roomService = roomService;
        _createValidator = createValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _roomService.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var room = await _roomService.GetByIdAsync(id);
        return room is null ? NotFound() : Ok(room);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody]CreateRoomDto dto, [FromServices] IHubContext<RoomHub> hub)
    {
        var validationResult = await _createValidator.ValidateAsync(dto);
        if(!validationResult.IsValid)
            return ValidationProblem(new ValidationProblemDetails(validationResult.ToDictionary()));
        var created = await _roomService.CreateAsync(dto);
        await hub.Clients.All.SendAsync("RoomsUpdated");
        return CreatedAtAction(nameof(GetById), new {id = created.Id}, created);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdateRoomDto dto, [FromServices] IHubContext<RoomHub> hub)
    {
        var updated = await _roomService.UpdateAsync(id, dto);
        if (!updated) return NotFound();
    
        await hub.Clients.All.SendAsync("RoomsUpdated");
        return updated ? NoContent() : NotFound();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, [FromServices] IHubContext<RoomHub> hub)
    {
        var deleted = await _roomService.DeleteAsync(id);
        if (!deleted) return NotFound();
    
        await hub.Clients.All.SendAsync("RoomsUpdated");
        return deleted ? NoContent() : NotFound();
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] RoomQueryParams query)
    {
        var result = await _roomService.SearchRoomsAsync(query);
        return Ok(result);
    }
}
