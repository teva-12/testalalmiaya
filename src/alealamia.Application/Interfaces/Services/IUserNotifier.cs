using alealamia.Domain.Enums;

namespace alealamia.Application.Interfaces.Services
{
    /// <summary>
    /// Tells one client or freelancer about a decision that concerns them (a price, an approval, a review...).
    /// Best effort by contract: an implementation must never throw, because the action that triggered it has already succeeded.
    /// </summary>
    public interface IUserNotifier
    {
        System.Threading.Tasks.Task NotifyClientAsync(int clientProfileId, string title, string message, NotificationType type);

        System.Threading.Tasks.Task NotifyFreelancerAsync(int freelancerProfileId, string title, string message, NotificationType type);

        /// <summary>Notifies the freelancer who made the given delivery.</summary>
        System.Threading.Tasks.Task NotifySubmissionOwnerAsync(int taskSubmissionId, string title, string message, NotificationType type);
    }
}
