using System.Collections.Concurrent;
using System.Net;
using System.Text.RegularExpressions;
using alealamia.Application.DTOs.Auth;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Integration.Tests.Support;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace alealamia.Integration.Tests.Api;

/// <summary>Forgot / reset password against the real API; the e-mail is captured instead of being sent.</summary>
[Collection(ApiCollection.Name)]
public class PasswordResetEndToEndTests
{
    private const string NewPassword = "Brand-New@456";

    private readonly ApiFixture _api;

    public PasswordResetEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AResetLink_ChangesThePassword_Once_AndSignsTheOldSessionOut()
    {
        var mailbox = new CapturingEmailSender();
        using var factory = CreateFactory(mailbox);
        using var client = factory.CreateClient();
        var email = $"reset.{Guid.NewGuid():N}@e2e.test";

        var registered = await client.PostJsonAsync("api/Auth/register", NewRegistration(email));
        await registered.ExpectAsync(HttpStatusCode.OK);
        var oldRefresh = (await registered.ReadAsync<AuthResultDto>()).Data!.RefreshToken;

        await (await client.PostJsonAsync("api/Auth/forgot-password", new { email })).ExpectAsync(HttpStatusCode.OK);

        var (linkEmail, token) = mailbox.LastLinkFor(email);
        Assert.Equal(email, linkEmail, ignoreCase: true);

        await (await client.PostJsonAsync("api/Auth/reset-password", new { email, token, newPassword = NewPassword }))
            .ExpectAsync(HttpStatusCode.OK);

        await (await client.PostJsonAsync("api/Auth/login", new LoginRequestDto { Email = email, Password = NewPassword }))
            .ExpectAsync(HttpStatusCode.OK);
        await (await client.PostJsonAsync("api/Auth/login", new LoginRequestDto { Email = email, Password = ApiFixture.UserPassword }))
            .ExpectAsync(HttpStatusCode.Unauthorized);

        // The session that existed before the reset can no longer be refreshed.
        await (await client.PostJsonAsync("api/Auth/refresh", new RefreshTokenRequestDto { RefreshToken = oldRefresh }))
            .ExpectAsync(HttpStatusCode.Unauthorized);

        // The same link cannot be used twice.
        await (await client.PostJsonAsync("api/Auth/reset-password", new { email, token, newPassword = "Another-One@789" }))
            .ExpectAsync(HttpStatusCode.BadRequest);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ForgotPassword_AnswersTheSame_ForAnUnknownEmail_AndSendsNothing()
    {
        var mailbox = new CapturingEmailSender();
        using var factory = CreateFactory(mailbox);
        using var client = factory.CreateClient();
        var email = $"nobody.{Guid.NewGuid():N}@e2e.test";

        var response = await client.PostJsonAsync("api/Auth/forgot-password", new { email });

        await response.ExpectAsync(HttpStatusCode.OK);
        Assert.True((await response.ReadAsync<ResultBody>()).Succeeded);
        Assert.Empty(mailbox.To(email));
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ResetPassword_RejectsAWrongToken_AndAWeakPassword()
    {
        var mailbox = new CapturingEmailSender();
        using var factory = CreateFactory(mailbox);
        using var client = factory.CreateClient();
        var email = $"reject.{Guid.NewGuid():N}@e2e.test";
        await (await client.PostJsonAsync("api/Auth/register", NewRegistration(email))).ExpectAsync(HttpStatusCode.OK);
        await client.PostJsonAsync("api/Auth/forgot-password", new { email });
        var (_, token) = mailbox.LastLinkFor(email);

        await (await client.PostJsonAsync("api/Auth/reset-password", new { email, token = "not-a-real-token", newPassword = NewPassword }))
            .ExpectAsync(HttpStatusCode.BadRequest);

        // A weak password is refused and the link stays usable for a better one.
        await (await client.PostJsonAsync("api/Auth/reset-password", new { email, token, newPassword = "weak" }))
            .ExpectAsync(HttpStatusCode.BadRequest);
        await (await client.PostJsonAsync("api/Auth/reset-password", new { email, token, newPassword = NewPassword }))
            .ExpectAsync(HttpStatusCode.OK);
    }

    private WebApplicationFactory<alealamia.API.Program> CreateFactory(CapturingEmailSender mailbox) =>
        _api.CreateFactory(
                ("RateLimiting:Auth:PermitLimit", "10000"),
                ("RateLimiting:Upload:PermitLimit", "10000"),
                ("App:FrontendUrl", "https://app.e2e.test"))
            .WithWebHostBuilder(builder => builder.ConfigureServices(services =>
                services.AddSingleton<IEmailSender>(mailbox)));

    private static RegisterRequestDto NewRegistration(string email) => new()
    {
        FirstName = "E2E",
        LastName = "User",
        Email = email,
        Password = ApiFixture.UserPassword,
        Role = AppRoles.Client
    };

    private sealed record ResultBody(bool Succeeded);

    private sealed class CapturingEmailSender : IEmailSender
    {
        private readonly ConcurrentQueue<EmailMessage> _sent = new();

        public System.Threading.Tasks.Task<bool> SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
        {
            _sent.Enqueue(message);
            return System.Threading.Tasks.Task.FromResult(true);
        }

        public IReadOnlyList<EmailMessage> To(string email) =>
            _sent.Where(m => string.Equals(m.To, email, StringComparison.OrdinalIgnoreCase)).ToList();

        public (string Email, string Token) LastLinkFor(string email)
        {
            var message = To(email).LastOrDefault()
                ?? throw new InvalidOperationException($"No e-mail was sent to {email}.");

            var link = Regex.Match(message.HtmlBody, @"https://app\.e2e\.test/reset-password\?email=([^&""]+)(?:&amp;|&)token=([^&""]+)");
            Assert.True(link.Success, "The e-mail does not contain a reset link.");

            return (Uri.UnescapeDataString(link.Groups[1].Value), Uri.UnescapeDataString(link.Groups[2].Value));
        }
    }
}
