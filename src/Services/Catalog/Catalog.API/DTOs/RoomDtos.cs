using System.ComponentModel.DataAnnotations;

namespace Catalog.API.DTOs;

public class CreateRoomDto
{
    public string RoomNumber { get; set; } = string.Empty;
    public string RoomType { get; set; } = string.Empty;
    public decimal PricePerNight { get; set; }
    public bool IsAvailable { get; set; } = true;
}


public record UpdateRoomDto(
    [Required, MaxLength(10)] string RoomNumber,
    [Required, MaxLength(30)]string RoomType, 
    [Range(100, 100000)]decimal PricePerNight,
    bool IsAvailable);

public record RoomResponseDto(int Id, string RoomNumber, string RoomType, decimal PricePerNight, bool IsAvailable);

public class RoomQueryParams
{
    public string? RoomType { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public bool? IsAvailable { get; set; }
    public string? SortBy { get; set; } // "price_asc" or "price_desc"
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

public class PagedResult<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}