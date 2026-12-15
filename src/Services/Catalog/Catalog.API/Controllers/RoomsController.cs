using Catalog.API.Data;
using Catalog.API.DTOs;
using Catalog.API.Models;
using Catalog.API.Services;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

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

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(CreateRoomDto dto)
    {
        var validationResult = await _createValidator.ValidateAsync(dto);
        if(!validationResult.IsValid)
            return ValidationProblem(new ValidationProblemDetails(validationResult.ToDictionary()));
        var created = await _roomService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new {id = created.Id}, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, UpdateRoomDto dto)
    {
        var updated = await _roomService.UpdateAsync(id, dto);
        return updated ? NoContent() : NotFound();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _roomService.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] RoomQueryParams query)
    {
        var result = await _roomService.SearchRoomsAsync(query);
        return Ok(result);
    }
}
