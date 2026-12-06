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

    public string? DemoUrl { get; set; }

    /// <summary>The service a client orders when they request this solution.</summary>
    public int? ServiceId { get; set; }

    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
