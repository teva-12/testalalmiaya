using alealamia.Application.Interfaces.Services;
using Google.Apis.Auth;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace alealamia.Infrastructure.Services
{
    /// <summary>
    /// Verifies Google ID tokens against Google's public keys. The token must have been issued for this
    /// application (<c>Google:ClientId</c>); without that setting Google sign-in is simply unavailable.
    /// </summary>
    public sealed class GoogleTokenVerifier : IGoogleTokenVerifier
    {
        private readonly string? _clientId;
        private readonly ILogger<GoogleTokenVerifier> _logger;

        public GoogleTokenVerifier(IConfiguration configuration, ILogger<GoogleTokenVerifier> logger)
        {
            _clientId = configuration["Google:ClientId"];
            _logger = logger;
        }

        public async Task<GoogleIdentity?> VerifyAsync(string idToken)
        {
            if (string.IsNullOrWhiteSpace(_clientId))
            {
                _logger.LogWarning("Google sign-in was attempted but Google:ClientId is not configured.");
                return null;
            }

            try
            {
                var payload = await GoogleJsonWebSignature.ValidateAsync(
                    idToken,
                    new GoogleJsonWebSignature.ValidationSettings { Audience = new[] { _clientId } });

                return new GoogleIdentity(
                    payload.Email ?? string.Empty,
                    payload.EmailVerified,
                    payload.GivenName ?? string.Empty,
                    payload.FamilyName ?? string.Empty);
            }
            catch (InvalidJwtException)
            {
                return null;
            }
        }
    }
}
