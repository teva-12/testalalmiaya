using alealamia.Application.DTOs.Common;

namespace alealamia.Application.DTOs;

public class AuditLogDto
{
    public long Id { get; set; }
    public string? UserId { get; set; }
    public string? UserEmail { get; set; }
    public string? Role { get; set; }
    public string Method { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string Path { get; set; } = string.Empty;
    public int StatusCode { get; set; }
    public string? IpAddress { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class AuditLogFilterDto
{
    public string? UserId { get; set; }
    public string? Method { get; set; }
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}

/// <summary>What the API records for one request; the service adds the timestamp.</summary>
public sealed record AuditEntry(string? UserId, string? Role, string Method, string Action, string Path, int StatusCode, string? IpAddress);
