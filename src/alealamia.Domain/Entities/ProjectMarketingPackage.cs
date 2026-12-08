using alealamia.Domain.Enums;

namespace alealamia.Domain.Entities;

public class ProjectMarketingPackage
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public int MarketingPackageId { get; set; }
    public decimal PriceAtPurchase { get; set; }

    /// <summary>The platforms the client chose, comma separated keys (for example "facebook,instagram"). Empty for flat-price packages.</summary>
    public string Platforms { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public MarketingSubscriptionStatus Status { get; set; } = MarketingSubscriptionStatus.Active;
    public DateTime CreatedAt { get; set; }

    public Project Project { get; set; } = null!;
    public MarketingPackage MarketingPackage { get; set; } = null!;
    public ICollection<ProjectMarketingPackageItem> Items { get; set; } = new List<ProjectMarketingPackageItem>();
}