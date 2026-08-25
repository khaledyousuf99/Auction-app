using System.Security.Claims;
using AuctionApi.Data;
using AuctionApi.DTOs;
using AuctionApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuctionApi.Controllers;

[ApiController]
[Route("api")]
[Authorize] 
public class BidsController : ControllerBase
{
    private readonly AppDbContext _db;

    public BidsController(AppDbContext db)
    {
        _db = db;
    }

    private int GetCurrentUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    
    [HttpPost("auctions/{auctionId}/bids")]
    public async Task<ActionResult<BidDto>> PlaceBid(int auctionId, BidCreateDto dto)
    {
        var userId = GetCurrentUserId();
        var auction = await _db.Auctions.Include(a => a.Bids)
            .FirstOrDefaultAsync(a => a.Id == auctionId);

        if (auction == null) return NotFound("Auktionen finns inte.");
        if (!auction.IsOpen) return BadRequest("Auktionen är stängd.");
        if (auction.UserId == userId) return BadRequest("Du kan inte lägga bud på din egen auktion.");

        var highest = auction.Bids.Any() ? auction.Bids.Max(b => b.Amount) : auction.Price - 0.01m;

        if (dto.Amount <= highest)
            return BadRequest($"Budet är för lågt. Det måste vara högre än {highest:0.00} kr.");

        var bid = new Bid
        {
            Amount = dto.Amount,
            Date = DateTime.Now,
            AuctionId = auctionId,
            UserId = userId
        };

        _db.Bids.Add(bid);
        await _db.SaveChangesAsync();

        var user = await _db.Users.FindAsync(userId);

        return Ok(new BidDto
        {
            Id = bid.Id,
            Amount = bid.Amount,
            Date = bid.Date,
            UserId = userId,
            UserName = user!.UserName
        });
    }

    // 
    [HttpDelete("bids/{id}")]
    public async Task<IActionResult> RemoveBid(int id)
    {
        var userId = GetCurrentUserId();
        var bid = await _db.Bids.Include(b => b.Auction).ThenInclude(a => a.Bids)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (bid == null) return NotFound();
        if (bid.UserId != userId) return Forbid();
        if (!bid.Auction.IsOpen) return BadRequest("Auktionen är stängd, budet kan inte ångras.");

        var latestBidId = bid.Auction.Bids.OrderByDescending(b => b.Date).First().Id;
        if (bid.Id != latestBidId)
            return BadRequest("Bara det senast lagda budet kan ångras.");

        _db.Bids.Remove(bid);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
