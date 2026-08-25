namespace AuctionApi.Models;

public class User
{
    public int Id { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;

    
    public string Role { get; set; } = "User";

    
    public bool IsActive { get; set; } = true;

    public List<Auction> Auctions { get; set; } = new();
    public List<Bid> Bids { get; set; } = new();
}
