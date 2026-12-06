namespace alealamia.Application.Interfaces.Services
{
    public sealed record GoogleIdentity(string Email, bool EmailVerified, string FirstName, string LastName);

    /// <summary>Validates a Google ID token (signature, audience, expiry) and returns who it belongs to.</summary>
    public interface IGoogleTokenVerifier
    {
        /// <summary>Null when the token is invalid, expired, or issued for another application.</summary>
        Task<GoogleIdentity?> VerifyAsync(string idToken);
    }
}
