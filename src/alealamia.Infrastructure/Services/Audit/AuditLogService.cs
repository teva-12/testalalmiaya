using alealamia.Application.DTOs;
using alealamia.Application.DTOs.Common;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Entities;
using alealamia.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace alealamia.Infrastructure.Services.Audit;

public class AuditLogService : IAuditLogService
{
    private const int MaxPageSize = 200;

    private readonly ApplicationDbContext _db;
    private readonly ILogger<AuditLogService> _logger;

    public AuditLogService(ApplicationDbContext db, ILogger<AuditLogService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async System.Threading.Tasks.Task RecordAsync(AuditEntry entry)
    {
        try
        {
            _db.AuditLogs.Add(new AuditLog
            {
                UserId = Trim(entry.UserId, 450),
                Role = Trim(entry.Role, 50),
                Method = Trim(entry.Method, 10)!,
                Action = Trim(entry.Action, 200)!,
                Path = Trim(entry.Path, 400)!,
                StatusCode = entry.StatusCode,
                IpAddress = Trim(entry.IpAddress, 64),
                CreatedAt = DateTime.UtcNow
            });

            await _db.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Could not write an audit log entry for {Action}.", entry.Action);
        }
    }

    public async Task<PagedResultDto<AuditLogDto>> GetPageAsync(AuditLogFilterDto filter)
    {
        var page = Math.Max(1, filter.Page);
        var size = Math.Clamp(filter.PageSize, 1, MaxPageSize);

        var logs = _db.AuditLogs.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(filter.UserId))
            logs = logs.Where(x => x.UserId == filter.UserId);
        if (!string.IsNullOrWhiteSpace(filter.Method))
        {
            var method = filter.Method.Trim().ToUpperInvariant();
            logs = logs.Where(x => x.Method == method);
        }
        if (filter.From.HasValue)
            logs = logs.Where(x => x.CreatedAt >= filter.From.Value);
        if (filter.To.HasValue)
            logs = logs.Where(x => x.CreatedAt <= filter.To.Value);

        var total = await logs.CountAsync();

        var items = await (
            from l in logs.OrderByDescending(x => x.CreatedAt).ThenByDescending(x => x.Id).Skip((page - 1) * size).Take(size)
            join u in _db.Users.AsNoTracking() on l.UserId equals u.Id into users
            from u in users.DefaultIfEmpty()
            orderby l.CreatedAt descending, l.Id descending
            select new AuditLogDto
            {
                Id = l.Id,
                UserId = l.UserId,
                UserEmail = u == null ? null : u.Email,
                Role = l.Role,
                Method = l.Method,
                Action = l.Action,
                Path = l.Path,
                StatusCode = l.StatusCode,
                IpAddress = l.IpAddress,
                CreatedAt = l.CreatedAt
            }).ToListAsync();

        return new PagedResultDto<AuditLogDto> { Items = items, TotalCount = total, PageNumber = page, PageSize = size };
    }

    public Task<int> PurgeOlderThanAsync(DateTime cutoffUtc, CancellationToken cancellationToken = default)
        => _db.AuditLogs.Where(x => x.CreatedAt < cutoffUtc).ExecuteDeleteAsync(cancellationToken);

    private static string? Trim(string? value, int max)
        => value is null ? null : value.Length <= max ? value : value[..max];
}
