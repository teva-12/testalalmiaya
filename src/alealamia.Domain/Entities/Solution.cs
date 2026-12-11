namespace alealamia.Domain.Entities;

/// <summary>
/// A ready-made solution the company sells (cashier system, website, mobile app...). Managed by the admin and shown to
/// visitors. Ordering one creates a normal project for the linked service, so the whole request flow is reused.
/// </summary>
public class Solution
{
    public int Id { get; set; }

    /// <summary>URL-safe unique key, for example "pos". The web app uses it to pick the interactive demo.</summary>
    public string Slug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    /// <summary>One feature per line.</summary>
    public string Features { get; set; } = string.Empty;

    // Arabic version of the text above. Empty means "not translated yet": the web app then shows the English text.
    public string NameAr { get; set; } = string.Empty;
    public string TaglineAr { get; set; } = string.Empty;
    public string DescriptionAr { get; set; } = string.Empty;

    /// <summary>One Arabic feature per line, in the same order as Features.</summary>
    public string FeaturesAr { get; set; } = string.Empty;

    public string? DemoUrl { get; set; }

    /// <summary>Price of the solution as it is shown, ready to use.</summary>
    public decimal Price { get; set; }

    /// <summary>Extra price when the client asks for changes to the ready-made solution. Null means "agreed after a meeting".</summary>
    public decimal? CustomizationPrice { get; set; }

    /// <summary>Monthly maintenance subscription (hosting, support, small edits) charged after delivery. Zero means none.</summary>
    public decimal MonthlyFee { get; set; }

    /// <summary>One of SolutionCategories: which group of the catalogue the solution belongs to.</summary>
    public string Category { get; set; } = "other";

    /// <summary>The service a client orders when they request this solution.</summary>
    public int? ServiceId { get; set; }

    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
