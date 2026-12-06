using alealamia.Application.DTOs.Auth;
using alealamia.Application.DTOs.Common;

namespace alealamia.Application.Interfaces.Services
{
    public interface IPasswordResetService
    {
        /// <summary>
        /// Sends a reset link when the e-mail belongs to an active account. The result is always a success so the
        /// endpoint cannot be used to find out which e-mails are registered.
        /// </summary>
        Task<ResultDto> RequestAsync(ForgotPasswordRequestDto dto);

        /// <summary>Sets a new password with a valid token, then signs the account out of every session.</summary>
        Task<ResultDto> ResetAsync(ResetPasswordRequestDto dto);
    }
}
