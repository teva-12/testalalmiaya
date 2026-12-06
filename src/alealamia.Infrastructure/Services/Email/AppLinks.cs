using alealamia.Application.Interfaces.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;

namespace alealamia.Infrastructure.Services.Email
{
    /// <summary>Section "App". FrontendUrl is the public address of the web application.</summary>
    public sealed class AppLinkOptions
    {
        public const string SectionName = "App";

        public string FrontendUrl { get; set; } = string.Empty;
    }

    public sealed class AppLinks : IAppLinks
    {
        private readonly string _frontend;

        public AppLinks(IOptions<AppLinkOptions> options, IConfiguration configuration)
        {
            // App:FrontendUrl wins; otherwise the first allowed CORS origin (the web app's own address) is the best guess.
            var url = options.Value.FrontendUrl;
            if (string.IsNullOrWhiteSpace(url))
                url = configuration.GetSection("Cors:AllowedOrigins").GetChildren().Select(c => c.Value).FirstOrDefault(v => !string.IsNullOrWhiteSpace(v));

            _frontend = string.IsNullOrWhiteSpace(url) ? "http://localhost:5173" : url.TrimEnd('/');
        }

        public string PasswordReset(string email, string token) =>
            $"{_frontend}/reset-password?email={Uri.EscapeDataString(email)}&token={Uri.EscapeDataString(token)}";
    }
}
