using alealamia.Application.Interfaces.Services;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace alealamia.Infrastructure.Services.Audit;

/// <summary>Keeps the audit log from growing forever: entries older than 180 days are removed once a day.</summary>
public class AuditLogRetentionService : BackgroundService
{
    private static readonly TimeSpan Interval = TimeSpan.FromHours(24);
    private static readonly TimeSpan Retention = TimeSpan.FromDays(180);

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<AuditLogRetentionService> _logger;

    public AuditLogRetentionService(IServiceScopeFactory scopeFactory, ILogger<AuditLogRetentionService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(Interval);

        do
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var audit = scope.ServiceProvider.GetRequiredService<IAuditLogService>();
                var removed = await audit.PurgeOlderThanAsync(DateTime.UtcNow - Retention, stoppingToken);
                _logger.LogInformation("Audit log retention removed {Count} old entries.", removed);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                _logger.LogError(ex, "Audit log retention failed.");
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }
}
