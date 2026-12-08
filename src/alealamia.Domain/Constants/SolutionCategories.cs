namespace alealamia.Domain.Constants;

/// <summary>The groups the solution catalogue is split into, so a client finds what fits their business.</summary>
public static class SolutionCategories
{
    public const string Store = "store";
    public const string Restaurant = "restaurant";
    public const string Website = "website";
    public const string App = "app";
    public const string Other = "other";

    public static readonly IReadOnlyList<string> All = new[] { Store, Restaurant, Website, App, Other };

    public static bool IsValid(string? key) => key is not null && All.Contains(key);
}
