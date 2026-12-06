namespace alealamia.Infrastructure.Services.Email
{
    /// <summary>Section "Email". Delivery stays off until a Host is configured (on the server, never in the repository).</summary>
    public sealed class SmtpEmailOptions
    {
        public const string SectionName = "Email";

        public string Host { get; set; } = string.Empty;
        public int Port { get; set; } = 587;
        public bool EnableSsl { get; set; } = true;
        public string UserName { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FromAddress { get; set; } = string.Empty;
        public string FromName { get; set; } = "Al-Alamia";
        public int TimeoutSeconds { get; set; } = 15;

        public bool IsConfigured =>
            !string.IsNullOrWhiteSpace(Host) && !string.IsNullOrWhiteSpace(FromAddress);
    }
}
