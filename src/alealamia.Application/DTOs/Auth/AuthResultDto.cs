using System;
using System.Collections.Generic;
using System.Text;

namespace alealamia.Application.DTOs.Auth
{
    public class AuthResultDto
    {
        public bool Succeeded { get; set; }
        public AuthResponseDto? Data { get; set; }
        /// <summary>True when a first-time Google sign-in must choose an account type before the account is created.</summary>
        public bool RequiresRole { get; set; }
        public IEnumerable<string> Errors { get; set; } = new List<string>();
    }
}
