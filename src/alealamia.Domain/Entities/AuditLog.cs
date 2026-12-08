namespace alealamia.Domain.Entities;

/// <summary>
/// One state-changing request made by a signed-in person: who did it, what they called and when.
/// Request bodies are never stored, so no personal data or secrets end up in the log.
/// </summary>
public class AuditLog
{
    public long Id { get; set; }

    /// <summary>Not a foreign key on purpose: the record outlives the account.</summary>
    public string? UserId { get; set; }
    public string? Role { get; set; }

    /// <summary>HTTP method, for example POST.</summary>
    public string Method { get; set; } = string.Empty;

    /// <summary>Controller and action, for example "Projects.UpdateStatus".</summary>
    public string Action { get; set; } = string.Empty;

    public string Path { get; set; } = string.Empty;
    public int StatusCode { get; set; }
    public string? IpAddress { get; set; }
    public DateTime CreatedAt { get; set; }
}
