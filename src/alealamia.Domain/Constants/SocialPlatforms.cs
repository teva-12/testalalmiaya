namespace alealamia.Domain.Constants;

/// <summary>The social platforms a marketing package can cover. The web app shows an icon for each key.</summary>
public static class SocialPlatforms
{
    public static readonly IReadOnlyList<string> All = new[]
    {
        "facebook", "instagram", "tiktok", "youtube", "linkedin", "x", "snapchat", "whatsapp"
    };

    public static bool IsValid(string key) => All.Contains(key);

    /// <summary>Lower-cases, trims and de-duplicates the keys; rejects any key that is not a supported platform.</summary>
    public static List<string> Normalize(IEnumerable<string>? keys)
    {
        var result = new List<string>();
        foreach (var raw in keys ?? Enumerable.Empty<string>())
        {
            var key = (raw ?? string.Empty).Trim().ToLowerInvariant();
            if (!IsValid(key))
                throw new ArgumentException($"\"{raw}\" is not a supported social platform.");
            if (!result.Contains(key))
                result.Add(key);
        }
        return result;
    }

    public static List<string> Split(string? stored)
        => (stored ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();
}
