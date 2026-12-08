using alealamia.Application.DTOs;
using alealamia.Application.DTOs.Common;

namespace alealamia.Application.Interfaces.Services;

public interface IAuditLogService
{
    /// <summary>Best effort: a failure to write the log never breaks the request that was audited.</summary>
    Task RecordAsync(AuditEntry entry);

    Task<PagedResultDto<AuditLogDto>> GetPageAsync(AuditLogFilterDto filter);

    /// <summary>Deletes entries older than the cut-off and returns how many were removed.</summary>
    Task<int> PurgeOlderThanAsync(DateTime cutoffUtc, CancellationToken cancellationToken = default);
}
