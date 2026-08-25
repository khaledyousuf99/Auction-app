using System.ComponentModel.DataAnnotations;

namespace AuctionApi.DTOs;

public class BidCreateDto
{
    [Range(0.01, double.MaxValue)]
    public decimal Amount { get; set; }
}

public class BidDto
{
    public int Id { get; set; }
    public decimal Amount { get; set; }
    public DateTime Date { get; set; }
    public string UserName { get; set; } = string.Empty;
    public int UserId { get; set; }
}
