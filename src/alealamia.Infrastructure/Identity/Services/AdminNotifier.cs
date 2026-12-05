using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using alealamia.Infrastructure.Identity.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;

namespace alealamia.Infrastructure.Identity
{
    public sealed class AdminNotifier : IAdminNotifier
    {
        private readonly UserManager<ApplicationUser> _users;
        private readonly INotificationService _notifications;
        private readonly ILogger<AdminNotifier> _logger;

        public AdminNotifier(
            UserManager<ApplicationUser> users,
            INotificationService notifications,
            ILogger<AdminNotifier> logger)
        {
            _users = users;
            _notifications = notifications;
            _logger = logger;
        }

        public async System.Threading.Tasks.Task NotifyAdminsAsync(string title, string message, NotificationType type)
        {
            try
            {
                var admins = await _users.GetUsersInRoleAsync(AppRoles.Admin);
                foreach (var admin in admins.Where(a => a.IsActive))
                    await _notifications.NotifyAsync(admin.Id, title, message, type);
            }
            catch (Exception ex)
            {
                // The action that raised the event already succeeded; losing a notification must not turn it into an error.
                _logger.LogWarning(ex, "Could not notify the admins about \"{Title}\".", title);
            }
        }
    }
}
