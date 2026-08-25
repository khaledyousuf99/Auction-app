namespace AuctionApi.Models;

public class Bid
{
    public int Id { get; set; }
    public decimal Amount { get; set; }
    public DateTime Date { get; set; } = DateTime.Now;

    public int AuctionId { get; set; }
    public Auction Auction { get; set; } = null!;

    public int UserId { get; set; }
    public User User { get; set; } = null!;
}
