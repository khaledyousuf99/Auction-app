using AuctionApi.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuctionApi.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _db;

    public AdminController(AppDbContext db)
    {
        _db = db;
    }

    // PUT /api/admin/auctions/5/deactivate
    [HttpPut("auctions/{id}/deactivate")]
    public async Task<IActionResult> DeactivateAuction(int id)
    {
        var auction = await _db.Auctions.FindAsync(id);
        if (auction == null) return NotFound();

        auction.IsActive = false;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    
    [HttpPut("users/{id}/deactivate")]
    public async Task<IActionResult> DeactivateUser(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.IsActive = false;
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
