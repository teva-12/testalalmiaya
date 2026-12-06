using System.Net;
using alealamia.Application.DTOs.Auth;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Integration.Tests.Support;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace alealamia.Integration.Tests.Api;

/// <summary>Sign in with Google against the real API; Google's token check is replaced by a fake.</summary>
[Collection(ApiCollection.Name)]
public class GoogleSignInEndToEndTests
{
    private readonly ApiFixture _api;

    public GoogleSignInEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ANewPerson_MustChooseARole_ThenGetsAnAccountAndASession()
    {
        using var factory = CreateFactory();
        using var client = factory.CreateClient();
        var email = $"g.{Guid.NewGuid():N}@e2e.test";
        var token = FakeGoogle.Token(email, verified: true);

        var first = await client.PostJsonAsync("api/Auth/google", new { idToken = token });
        await first.ExpectAsync(HttpStatusCode.Conflict);
        Assert.True((await first.ReadAsync<AuthResultDto>()).RequiresRole);

        var created = await client.PostJsonAsync("api/Auth/google", new { idToken = token, role = AppRoles.Freelancer });
        await created.ExpectAsync(HttpStatusCode.OK);
        var data = (await created.ReadAsync<AuthResultDto>()).Data!;
        Assert.Equal(email, data.User.Email, ignoreCase: true);
        Assert.Contains(AppRoles.Freelancer, data.User.Roles);

        // The same Google account signs straight in afterwards; the role in the request is ignored.
        var again = await client.PostJsonAsync("api/Auth/google", new { idToken = token, role = AppRoles.Client });
        await again.ExpectAsync(HttpStatusCode.OK);
        Assert.Contains(AppRoles.Freelancer, (await again.ReadAsync<AuthResultDto>()).Data!.User.Roles);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AnExistingAccount_IsLinkedByVerifiedEmail()
    {
        using var factory = CreateFactory();
        using var client = factory.CreateClient();
        var email = $"g.{Guid.NewGuid():N}@e2e.test";

        await (await client.PostJsonAsync("api/Auth/register", new RegisterRequestDto
        {
            FirstName = "E2E", LastName = "User", Email = email, Password = ApiFixture.UserPassword, Role = AppRoles.Client
        })).ExpectAsync(HttpStatusCode.OK);

        var response = await client.PostJsonAsync("api/Auth/google", new { idToken = FakeGoogle.Token(email, verified: true) });
        await response.ExpectAsync(HttpStatusCode.OK);
        Assert.Contains(AppRoles.Client, (await response.ReadAsync<AuthResultDto>()).Data!.User.Roles);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AnUnverifiedEmail_OrABadToken_IsRejected()
    {
        using var factory = CreateFactory();
        using var client = factory.CreateClient();
        var email = $"g.{Guid.NewGuid():N}@e2e.test";

        await (await client.PostJsonAsync("api/Auth/google", new { idToken = FakeGoogle.Token(email, verified: false), role = AppRoles.Client }))
            .ExpectAsync(HttpStatusCode.Unauthorized);
        await (await client.PostJsonAsync("api/Auth/google", new { idToken = "not-a-google-token", role = AppRoles.Client }))
            .ExpectAsync(HttpStatusCode.Unauthorized);
        await (await client.PostJsonAsync("api/Auth/google", new { idToken = FakeGoogle.Token(email, verified: true), role = AppRoles.Admin }))
            .ExpectAsync(HttpStatusCode.Conflict);
    }

    private WebApplicationFactory<alealamia.API.Program> CreateFactory() =>
        _api.CreateFactory(
                ("RateLimiting:Auth:PermitLimit", "10000"),
                ("RateLimiting:Upload:PermitLimit", "10000"))
            .WithWebHostBuilder(builder => builder.ConfigureServices(services =>
                services.AddSingleton<IGoogleTokenVerifier, FakeGoogle>()));

    /// <summary>Accepts tokens shaped "ok|email|verified" and rejects anything else.</summary>
    private sealed class FakeGoogle : IGoogleTokenVerifier
    {
        public static string Token(string email, bool verified) => $"ok|{email}|{verified}";

        public System.Threading.Tasks.Task<GoogleIdentity?> VerifyAsync(string idToken)
        {
            var parts = idToken.Split('|');
            GoogleIdentity? identity = parts.Length == 3 && parts[0] == "ok"
                ? new GoogleIdentity(parts[1], bool.Parse(parts[2]), "Google", "Person")
                : null;
            return System.Threading.Tasks.Task.FromResult(identity);
        }
    }
}
