using alealamia.Domain.Enums;

namespace alealamia.Application.Interfaces.Services
{
    /// <summary>
    /// Tells every active admin that something needs attention (a new client request, a freelancer waiting for approval...).
    /// Operational events go to admins only: clients and freelancers never receive them.
    /// Best effort by contract: an implementation must never throw, because the request that triggered it has already succeeded.
    /// </summary>
    public interface IAdminNotifier
    {
        System.Threading.Tasks.Task NotifyAdminsAsync(string title, string message, NotificationType type);
    }
}
