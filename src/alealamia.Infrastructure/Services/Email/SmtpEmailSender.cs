using System.Net;
using System.Net.Mail;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Entities;
using alealamia.Domain.Enums;
using alealamia.Infrastructure.Persistence.Context;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace alealamia.Infrastructure.Services.Email
{
    public sealed class SmtpEmailSender : IEmailSender
    {
        private readonly SmtpEmailOptions _options;
        private readonly ApplicationDbContext _context;
        private readonly ILogger<SmtpEmailSender> _logger;

        public SmtpEmailSender(
            IOptions<SmtpEmailOptions> options,
            ApplicationDbContext context,
            ILogger<SmtpEmailSender> logger)
        {
            _options = options.Value;
            _context = context;
            _logger = logger;
        }

        public async Task<bool> SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
        {
            var log = new EmailNotificationLog
            {
                UserId = message.UserId,
                RecipientEmail = Truncate(message.To, 256),
                Subject = Truncate(message.Subject, 300),
                NotificationType = Truncate(message.NotificationType, 100),
                Status = EmailDeliveryStatus.Pending
            };

            if (!_options.IsConfigured)
            {
                log.Status = EmailDeliveryStatus.Failed;
                log.ErrorMessage = "Email delivery is not configured.";
                _logger.LogWarning("E-mail \"{Type}\" was not sent: delivery is not configured.", message.NotificationType);
                await SaveLogAsync(log, cancellationToken);
                return false;
            }

            try
            {
                using var client = new SmtpClient(_options.Host, _options.Port)
                {
                    EnableSsl = _options.EnableSsl,
                    Timeout = _options.TimeoutSeconds * 1000,
                    DeliveryMethod = SmtpDeliveryMethod.Network
                };

                if (!string.IsNullOrWhiteSpace(_options.UserName))
                    client.Credentials = new NetworkCredential(_options.UserName, _options.Password);

                using var mail = new MailMessage
                {
                    From = new MailAddress(_options.FromAddress, _options.FromName),
                    Subject = message.Subject,
                    Body = message.HtmlBody,
                    IsBodyHtml = true
                };
                mail.To.Add(message.To);

                await client.SendMailAsync(mail, cancellationToken);

                log.Status = EmailDeliveryStatus.Sent;
                log.SentAt = DateTime.UtcNow;
            }
            catch (Exception ex)
            {
                log.Status = EmailDeliveryStatus.Failed;
                log.ErrorMessage = Truncate(ex.Message, 2000);
                _logger.LogError(ex, "E-mail \"{Type}\" could not be sent.", message.NotificationType);
            }

            await SaveLogAsync(log, cancellationToken);

            return log.Status == EmailDeliveryStatus.Sent;
        }

        private async System.Threading.Tasks.Task SaveLogAsync(EmailNotificationLog log, CancellationToken cancellationToken)
        {
            try
            {
                _context.EmailNotificationLogs.Add(log);
                await _context.SaveChangesAsync(cancellationToken);
            }
            catch (Exception ex)
            {
                // The delivery log is diagnostics; failing to write it must not fail the flow that sent the e-mail.
                _logger.LogWarning(ex, "Could not record the e-mail delivery log.");
            }
        }

        private static string Truncate(string value, int max) =>
            value.Length <= max ? value : value[..max];
    }
}
