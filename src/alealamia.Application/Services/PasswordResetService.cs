using System.Net;
using alealamia.Application.DTOs.Auth;
using alealamia.Application.DTOs.Common;
using alealamia.Application.Interfaces.Repositories;
using alealamia.Application.Interfaces.Services;
using Microsoft.Extensions.Logging;

namespace alealamia.Application.Services
{
    public class PasswordResetService : IPasswordResetService
    {
        public const string InvalidLinkMessage = "This reset link is invalid or has expired. Please request a new one.";
        public const string ResetFailedMessage = "Could not reset the password. Please try again.";

        public const string EmailType = "PasswordReset";

        private readonly IIdentityService _identity;
        private readonly IEmailSender _email;
        private readonly IAppLinks _links;
        private readonly IRefreshTokenRepository _refreshTokens;
        private readonly ILogger<PasswordResetService> _logger;

        public PasswordResetService(
            IIdentityService identity,
            IEmailSender email,
            IAppLinks links,
            IRefreshTokenRepository refreshTokens,
            ILogger<PasswordResetService> logger)
        {
            _identity = identity;
            _email = email;
            _links = links;
            _refreshTokens = refreshTokens;
            _logger = logger;
        }

        public async Task<ResultDto> RequestAsync(ForgotPasswordRequestDto dto)
        {
            var ok = new ResultDto { Succeeded = true };

            if (dto is null || string.IsNullOrWhiteSpace(dto.Email))
                return ok;

            try
            {
                var user = await _identity.GetUserByEmailAsync(dto.Email.Trim());

                if (user == null || !await _identity.IsActiveAsync(user.Id))
                    return ok;

                var token = await _identity.GeneratePasswordResetTokenAsync(user.Email);

                if (token == null)
                    return ok;

                var link = _links.PasswordReset(user.Email, token);
                var name = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(user.FullName) ? user.Email : user.FullName);

                await _email.SendAsync(new EmailMessage(
                    user.Email,
                    "Reset your Al-Alamia password | إعادة تعيين كلمة المرور",
                    BuildBody(name, link),
                    EmailType,
                    user.Id));
            }
            catch (Exception ex)
            {
                // Same answer as for an unknown e-mail: the caller must not learn anything from a failure.
                _logger.LogError(ex, "Could not process a password reset request.");
            }

            return ok;
        }

        public async Task<ResultDto> ResetAsync(ResetPasswordRequestDto dto)
        {
            if (dto is null ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Token) ||
                string.IsNullOrEmpty(dto.NewPassword))
            {
                return Failed(InvalidLinkMessage);
            }

            try
            {
                var user = await _identity.GetUserByEmailAsync(dto.Email.Trim());

                if (user == null || !await _identity.IsActiveAsync(user.Id))
                    return Failed(InvalidLinkMessage);

                var result = await _identity.ResetPasswordAsync(user.Email, dto.Token, dto.NewPassword);

                if (!result.Succeeded)
                    return new ResultDto { Succeeded = false, Errors = result.Errors.ToList() };

                // Whoever knew the old password (or stole a session) is signed out everywhere.
                await _refreshTokens.RevokeAllForUserAsync(user.Id, DateTime.UtcNow);

                return new ResultDto { Succeeded = true };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Password reset failed.");

                return Failed(ResetFailedMessage);
            }
        }

        private static ResultDto Failed(string error) =>
            new() { Succeeded = false, Errors = new List<string> { error } };

        private static string BuildBody(string name, string link)
        {
            var safeLink = WebUtility.HtmlEncode(link);

            return
$@"<div style=""font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:auto;color:#1f2937"">
  <h2 style=""margin:0 0 12px"">Al-Alamia</h2>
  <p>Hello {name},</p>
  <p>We received a request to reset your password. This link is valid for a limited time.</p>
  <p><a href=""{safeLink}"" style=""display:inline-block;background:#1e293b;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none"">Reset password</a></p>
  <p style=""color:#6b7280;font-size:13px"">If you did not ask for this, ignore this e-mail; your password stays the same.</p>
  <hr style=""border:none;border-top:1px solid #e5e7eb;margin:18px 0"">
  <div dir=""rtl"" style=""text-align:right"">
    <p>مرحبًا {name}،</p>
    <p>وصلنا طلب لإعادة تعيين كلمة المرور. الرابط صالح لفترة محدودة.</p>
    <p style=""color:#6b7280;font-size:13px"">لو لم تطلب ذلك، تجاهل هذه الرسالة وستبقى كلمة المرور كما هي.</p>
  </div>
</div>";
        }
    }
}
