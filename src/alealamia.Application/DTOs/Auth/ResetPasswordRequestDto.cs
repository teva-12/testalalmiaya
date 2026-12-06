using System.ComponentModel.DataAnnotations;

namespace alealamia.Application.DTOs.Auth
{
    public class ResetPasswordRequestDto
    {
        [Required, EmailAddress, StringLength(256)]
        public string Email { get; set; } = string.Empty;

        [Required, StringLength(2048)]
        public string Token { get; set; } = string.Empty;

        [Required, StringLength(128)]
        public string NewPassword { get; set; } = string.Empty;
    }
}
