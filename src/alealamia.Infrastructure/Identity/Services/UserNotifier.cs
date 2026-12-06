using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Enums;
using alealamia.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace alealamia.Infrastructure.Identity
{
    public sealed class UserNotifier : IUserNotifier
    {
        private readonly ApplicationDbContext _context;
        private readonly INotificationService _notifications;
        private readonly ILogger<UserNotifier> _logger;

        public UserNotifier(
            ApplicationDbContext context,
            INotificationService notifications,
            ILogger<UserNotifier> logger)
        {
            _context = context;
            _notifications = notifications;
            _logger = logger;
        }

        public System.Threading.Tasks.Task NotifyClientAsync(int clientProfileId, string title, string message, NotificationType type) =>
            SendAsync(
                () => _context.ClientProfiles.AsNoTracking()
                    .Where(c => c.Id == clientProfileId).Select(c => c.UserId).FirstOrDefaultAsync(),
                title, message, type);

        public System.Threading.Tasks.Task NotifyFreelancerAsync(int freelancerProfileId, string title, string message, NotificationType type) =>
            SendAsync(
                () => _context.FreelancerProfiles.AsNoTracking()
                    .Where(f => f.Id == freelancerProfileId).Select(f => f.UserId).FirstOrDefaultAsync(),
                title, message, type);

        public System.Threading.Tasks.Task NotifySubmissionOwnerAsync(int taskSubmissionId, string title, string message, NotificationType type) =>
            SendAsync(
                () => _context.TaskSubmissions.AsNoTracking()
                    .Where(s => s.Id == taskSubmissionId).Select(s => s.FreelancerProfile.UserId).FirstOrDefaultAsync(),
                title, message, type);

        private async System.Threading.Tasks.Task SendAsync(
            Func<System.Threading.Tasks.Task<string?>> findUserId, string title, string message, NotificationType type)
        {
            try
            {
                var userId = await findUserId();

                if (!string.IsNullOrEmpty(userId))
                    await _notifications.NotifyAsync(userId, title, message, type);
            }
            catch (Exception ex)
            {
                // The decision that raised the event already succeeded; losing a notification must not turn it into an error.
                _logger.LogWarning(ex, "Could not deliver the notification \"{Title}\".", title);
            }
        }
    }
}
