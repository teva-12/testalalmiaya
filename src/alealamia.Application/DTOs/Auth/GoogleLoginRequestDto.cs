using System.ComponentModel.DataAnnotations;

namespace alealamia.Application.DTOs.Auth
{
    public class GoogleLoginRequestDto
    {
        /// <summary>The ID token (JWT) returned by Google Identity Services.</summary>
        [Required, StringLength(4096)]
        public string IdToken { get; set; } = string.Empty;

        /// <summary>Only needed the first time, when a new account is created (Client or Freelancer).</summary>
        [StringLength(50)]
        public string? Role { get; set; }
    }
}
