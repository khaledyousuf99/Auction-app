using System.ComponentModel.DataAnnotations;

namespace AuctionApi.DTOs;

public class AuctionCreateDto
{
    [Required, MinLength(2)]
    public string Title { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    [Range(1, double.MaxValue)]
    public decimal Price { get; set; }

    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
}

public class AuctionUpdateDto
{
    [Required, MinLength(2)]
    public string Title { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    // Ignoreras av servern om auktionen redan har bud
    [Range(1, double.MaxValue)]
    public decimal Price { get; set; }

    public DateTime EndDate { get; set; }
}

// Används i listor (sök-resultat)
public class AuctionListDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal? HighestBid { get; set; }
    public DateTime EndDate { get; set; }
    public bool IsOpen { get; set; }
    public string OwnerName { get; set; } = string.Empty;
}


public class AuctionDetailDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public bool IsOpen { get; set; }
    public string OwnerName { get; set; } = string.Empty;
    public int OwnerId { get; set; }

    
    public decimal? WinningBid { get; set; }

    
    public List<BidDto>? Bids { get; set; }

    
    public bool IsOwner { get; set; }
    public bool CanBid { get; set; }
    public bool CanEdit { get; set; }
}
