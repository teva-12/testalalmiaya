using System.ComponentModel.DataAnnotations;

namespace alealamia.Application.DTOs.Auth
{
    public class ForgotPasswordRequestDto
    {
        [Required, EmailAddress, StringLength(256)]
        public string Email { get; set; } = string.Empty;
    }
}
