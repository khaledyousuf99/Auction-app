using System.Security.Claims;
using AuctionApi.Data;
using AuctionApi.DTOs;
using AuctionApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuctionApi.Controllers;

[ApiController]
[Route("api/auctions")]
public class AuctionsController : ControllerBase
{
    private readonly AppDbContext _db;

    public AuctionsController(AppDbContext db)
    {
        _db = db;
    }

    
    private int? GetCurrentUserId()
    {
        var idClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return idClaim == null ? null : int.Parse(idClaim);
    }

    
    
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AuctionListDto>>> Search(
        [FromQuery] string? search, [FromQuery] string status = "open")
    {
        var query = _db.Auctions
            .Include(a => a.User)
            .Include(a => a.Bids)
            .Where(a => a.IsActive)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(a => a.Title.Contains(search));

        var now = DateTime.Now;
        query = status switch
        {
            "closed" => query.Where(a => a.EndDate <= now),
            "all" => query,
            _ => query.Where(a => a.EndDate > now) 
        };

        var result = await query
            .OrderByDescending(a => a.EndDate)
            .Select(a => new AuctionListDto
            {
                Id = a.Id,
                Title = a.Title,
                Price = a.Price,
                HighestBid = a.Bids.Any() ? a.Bids.Max(b => b.Amount) : (decimal?)null,
                EndDate = a.EndDate,
                IsOpen = a.IsActive && a.EndDate > now,
                OwnerName = a.User.UserName
            })
            .ToListAsync();

        return Ok(result);
    }

    
    [Authorize]
    [HttpGet("mine")]
    public async Task<ActionResult<IEnumerable<AuctionListDto>>> MyAuctions()
    {
        var userId = GetCurrentUserId()!.Value;
        var now = DateTime.Now;

        var result = await _db.Auctions
            .Include(a => a.User)
            .Include(a => a.Bids)
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.EndDate)
            .Select(a => new AuctionListDto
            {
                Id = a.Id,
                Title = a.Title,
                Price = a.Price,
                HighestBid = a.Bids.Any() ? a.Bids.Max(b => b.Amount) : (decimal?)null,
                EndDate = a.EndDate,
                IsOpen = a.IsActive && a.EndDate > now,
                OwnerName = a.User.UserName
            })
            .ToListAsync();

        return Ok(result);
    }

    
    [HttpGet("{id}")]
    public async Task<ActionResult<AuctionDetailDto>> GetById(int id)
    {
        var auction = await _db.Auctions
            .Include(a => a.User)
            .Include(a => a.Bids).ThenInclude(b => b.User)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (auction == null) return NotFound();

        var userId = GetCurrentUserId();
        var isOwner = userId.HasValue && userId.Value == auction.UserId;
        var isOpen = auction.IsOpen;

        var dto = new AuctionDetailDto
        {
            Id = auction.Id,
            Title = auction.Title,
            Description = auction.Description,
            Price = auction.Price,
            StartDate = auction.StartDate,
            EndDate = auction.EndDate,
            IsOpen = isOpen,
            OwnerName = auction.User.UserName,
            OwnerId = auction.UserId,
            IsOwner = isOwner,
            
            CanBid = userId.HasValue && !isOwner && isOpen,
            CanEdit = isOwner
        };

        if (isOpen)
        {
            
            dto.Bids = auction.Bids
                .OrderByDescending(b => b.Amount)
                .ThenByDescending(b => b.Date)
                .Select(b => new BidDto
                {
                    Id = b.Id,
                    Amount = b.Amount,
                    Date = b.Date,
                    UserName = b.User.UserName,
                    UserId = b.UserId
                })
                .ToList();
        }
        else
        {
            
            dto.WinningBid = auction.Bids.Any() ? auction.Bids.Max(b => b.Amount) : null;
        }

        return Ok(dto);
    }

    
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<AuctionDetailDto>> Create(AuctionCreateDto dto)
    {
        if (dto.EndDate <= dto.StartDate)
            return BadRequest("Slutdatum måste vara efter startdatum.");

        var userId = GetCurrentUserId()!.Value;

        var auction = new Auction
        {
            Title = dto.Title,
            Description = dto.Description,
            Price = dto.Price,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            UserId = userId,
            IsActive = true
        };

        _db.Auctions.Add(auction);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = auction.Id }, auction.Id);
    }

    
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, AuctionUpdateDto dto)
    {
        var userId = GetCurrentUserId()!.Value;
        var auction = await _db.Auctions.Include(a => a.Bids).FirstOrDefaultAsync(a => a.Id == id);

        if (auction == null) return NotFound();
        if (auction.UserId != userId) return Forbid();

        auction.Title = dto.Title;
        auction.Description = dto.Description;
        auction.EndDate = dto.EndDate;

        
        if (!auction.Bids.Any())
            auction.Price = dto.Price;

        await _db.SaveChangesAsync();
        return NoContent();
    }
}
