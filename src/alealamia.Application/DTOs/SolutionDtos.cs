using System.ComponentModel.DataAnnotations;

namespace alealamia.Application.DTOs.Solutions
{
    public class SolutionDto
    {
        public int Id { get; set; }
        public string Slug { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Tagline { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public List<string> Features { get; set; } = new();
        public string NameAr { get; set; } = string.Empty;
        public string TaglineAr { get; set; } = string.Empty;
        public string DescriptionAr { get; set; } = string.Empty;
        public List<string> FeaturesAr { get; set; } = new();
        public string? DemoUrl { get; set; }
        public decimal Price { get; set; }
        public decimal? CustomizationPrice { get; set; }
        public decimal MonthlyFee { get; set; }
        public string Category { get; set; } = "other";
        public int? ServiceId { get; set; }
        public int SortOrder { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class SaveSolutionDto
    {
        [Required, StringLength(60), RegularExpression("^[a-z0-9]+(-[a-z0-9]+)*$", ErrorMessage = "The slug may only contain lower-case letters, digits and dashes.")]
        public string Slug { get; set; } = string.Empty;

        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [Required, StringLength(250)]
        public string Tagline { get; set; } = string.Empty;

        [Required, StringLength(4000)]
        public string Description { get; set; } = string.Empty;

        [MaxLength(20)]
        public List<string> Features { get; set; } = new();

        [StringLength(150)]
        public string? NameAr { get; set; }

        [StringLength(250)]
        public string? TaglineAr { get; set; }

        [StringLength(4000)]
        public string? DescriptionAr { get; set; }

        [MaxLength(20)]
        public List<string>? FeaturesAr { get; set; }

        [StringLength(500)]
        public string? DemoUrl { get; set; }

        [Range(typeof(decimal), "0", "1000000000")]
        public decimal Price { get; set; }

        [Range(typeof(decimal), "0", "1000000000")]
        public decimal? CustomizationPrice { get; set; }

        [Range(typeof(decimal), "0", "1000000000")]
        public decimal MonthlyFee { get; set; }

        [StringLength(20)]
        public string Category { get; set; } = "other";

        public int? ServiceId { get; set; }

        [Range(0, 10000)]
        public int SortOrder { get; set; }

        public bool IsActive { get; set; } = true;
    }
}
