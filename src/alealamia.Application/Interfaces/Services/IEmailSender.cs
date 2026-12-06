namespace alealamia.Application.Interfaces.Services
{
    public sealed record EmailMessage(
        string To,
        string Subject,
        string HtmlBody,
        string NotificationType,
        string? UserId = null);

    public interface IEmailSender
    {
        /// <summary>
        /// Sends one e-mail and records the attempt. Never throws: returns false when the e-mail could not be sent
        /// (including when delivery is not configured), so a missing mail server never breaks a business flow.
        /// </summary>
        Task<bool> SendAsync(EmailMessage message, CancellationToken cancellationToken = default);
    }
}
