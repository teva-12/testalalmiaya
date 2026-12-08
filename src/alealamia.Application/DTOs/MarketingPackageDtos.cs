using System.ComponentModel.DataAnnotations;
using alealamia.Domain.Enums;

namespace alealamia.Application.DTOs.MarketingPackages
{
    public class MarketingPackageDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int DurationMonths { get; set; }
        public decimal DefaultPrice { get; set; }
        public decimal PricePerPlatform { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public List<MarketingPackageItemDto> Items { get; set; } = new();
    }

    public class CreateMarketingPackageDto
    {
        [Required] [StringLength(150)]
        public string Name { get; set; } = string.Empty;
        [StringLength(1000)]
        public string? Description { get; set; }
        [Range(1, 60)]
        public int DurationMonths { get; set; }
        [Range(typeof(decimal), "0", "1000000000")]
        public decimal DefaultPrice { get; set; }
        [Range(typeof(decimal), "0", "1000000000")]
        public decimal PricePerPlatform { get; set; }
    }

    public class UpdateMarketingPackageDto
    {
        [Required] [StringLength(150)]
        public string Name { get; set; } = string.Empty;
        [StringLength(1000)]
        public string? Description { get; set; }
        [Range(1, 60)]
        public int DurationMonths { get; set; }
        [Range(typeof(decimal), "0", "1000000000")]
        public decimal DefaultPrice { get; set; }
        [Range(typeof(decimal), "0", "1000000000")]
        public decimal PricePerPlatform { get; set; }
        public bool IsActive { get; set; }
    }

    public class MarketingPackageItemDto
    {
        public int Id { get; set; }
        public int MarketingPackageId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int DefaultQuantity { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateMarketingPackageItemDto
    {
        public int MarketingPackageId { get; set; }
        [Required] [StringLength(150)]
        public string Name { get; set; } = string.Empty;
        [StringLength(500)]
        public string? Description { get; set; }
        [Range(1, 100000)]
        public int DefaultQuantity { get; set; }
    }

    public class UpdateMarketingPackageItemDto
    {
        [Required] [StringLength(150)]
        public string Name { get; set; } = string.Empty;
        [StringLength(500)]
        public string? Description { get; set; }
        [Range(1, 100000)]
        public int DefaultQuantity { get; set; }
        public bool IsActive { get; set; }
    }

    public class ProjectMarketingPackageDto
    {
        public int Id { get; set; }
        public int ProjectId { get; set; }
        public int MarketingPackageId { get; set; }
        public string PackageName { get; set; } = string.Empty;
        public decimal PriceAtPurchase { get; set; }
        public List<string> Platforms { get; set; } = new();
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public MarketingSubscriptionStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<ProjectMarketingPackageItemDto> Items { get; set; } = new();
    }

    public class PurchaseMarketingPackageDto
    {
        public int ProjectId { get; set; }
        public int MarketingPackageId { get; set; }
        public DateTime StartDate { get; set; }
        public List<string>? Platforms { get; set; }
    }

    public class ProjectMarketingPackageItemDto
    {
        public int Id { get; set; }
        public int ProjectMarketingPackageId { get; set; }
        public int? OriginalPackageItemId { get; set; }
        public string NameSnapshot { get; set; } = string.Empty;
        public string? DescriptionSnapshot { get; set; }
        public int Quantity { get; set; }
    }

    /// <summary>What a client sends to buy a package. The project comes from the route and the start is decided by the server.</summary>
    public class PurchaseMarketingPackageRequest
    {
        [Range(1, int.MaxValue)]
        public int MarketingPackageId { get; set; }

        /// <summary>Platform keys the client wants (see SocialPlatforms). Required for packages priced per platform.</summary>
        [MaxLength(12)]
        public List<string>? Platforms { get; set; }
    }
}
