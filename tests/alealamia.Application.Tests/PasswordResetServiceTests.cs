using alealamia.Application.DTOs.Auth;
using alealamia.Application.DTOs.Identity;
using alealamia.Application.Interfaces.Repositories;
using alealamia.Application.Interfaces.Services;
using alealamia.Application.Services;
using Microsoft.Extensions.Logging;
using NSubstitute;
using Task = System.Threading.Tasks.Task;

namespace alealamia.Application.Tests;

public class PasswordResetServiceTests
{
    private const string Email = "user@test.com";

    private readonly IIdentityService _identity = Substitute.For<IIdentityService>();
    private readonly IEmailSender _email = Substitute.For<IEmailSender>();
    private readonly IAppLinks _links = Substitute.For<IAppLinks>();
    private readonly IRefreshTokenRepository _refreshTokens = Substitute.For<IRefreshTokenRepository>();
    private readonly PasswordResetService _service;

    public PasswordResetServiceTests()
    {
        _identity.GetUserByEmailAsync(Email).Returns(new ApplicationUserDto { Id = "u-1", Email = Email, FullName = "Test <User>" });
        _identity.IsActiveAsync("u-1").Returns(true);
        _identity.GeneratePasswordResetTokenAsync(Email).Returns("tok");
        _links.PasswordReset(Email, "tok").Returns("https://app.test/reset-password?email=user%40test.com&token=tok");

        _service = new PasswordResetService(_identity, _email, _links, _refreshTokens, Substitute.For<ILogger<PasswordResetService>>());
    }

    [Fact]
    public async Task Request_SendsTheLink_ToAnActiveAccount_AndEscapesTheName()
    {
        var result = await _service.RequestAsync(new ForgotPasswordRequestDto { Email = Email });

        Assert.True(result.Succeeded);
        await _email.Received(1).SendAsync(Arg.Is<EmailMessage>(m =>
            m.To == Email &&
            m.NotificationType == PasswordResetService.EmailType &&
            m.HtmlBody.Contains("token=tok") &&
            m.HtmlBody.Contains("Test &lt;User&gt;") &&
            !m.HtmlBody.Contains("<User>")));
    }

    [Fact]
    public async Task Request_AnswersTheSame_ForAnUnknownEmail_AndSendsNothing()
    {
        _identity.GetUserByEmailAsync("nobody@test.com").Returns((ApplicationUserDto?)null);

        var result = await _service.RequestAsync(new ForgotPasswordRequestDto { Email = "nobody@test.com" });

        Assert.True(result.Succeeded);
        await _email.DidNotReceiveWithAnyArgs().SendAsync(default!);
    }

    [Fact]
    public async Task Request_SendsNothing_ForAnInactiveAccount()
    {
        _identity.IsActiveAsync("u-1").Returns(false);

        var result = await _service.RequestAsync(new ForgotPasswordRequestDto { Email = Email });

        Assert.True(result.Succeeded);
        await _email.DidNotReceiveWithAnyArgs().SendAsync(default!);
    }

    [Fact]
    public async Task Request_StillSucceeds_WhenSendingThrows()
    {
        _email.SendAsync(Arg.Any<EmailMessage>()).Returns(Task.FromException<bool>(new InvalidOperationException("smtp down")));

        var result = await _service.RequestAsync(new ForgotPasswordRequestDto { Email = Email });

        Assert.True(result.Succeeded);
    }

    [Fact]
    public async Task Reset_Succeeds_AndSignsTheAccountOutEverywhere()
    {
        _identity.ResetPasswordAsync(Email, "tok", "New-Pass@123").Returns(new IdentityResultDto { Succeeded = true });

        var result = await _service.ResetAsync(new ResetPasswordRequestDto { Email = Email, Token = "tok", NewPassword = "New-Pass@123" });

        Assert.True(result.Succeeded);
        await _refreshTokens.Received(1).RevokeAllForUserAsync("u-1", Arg.Any<DateTime>());
    }

    [Fact]
    public async Task Reset_PassesTheErrorsOn_AndKeepsTheSessions_WhenTheIdentityLayerRefuses()
    {
        _identity.ResetPasswordAsync(Email, "bad", "weak").Returns(
            new IdentityResultDto { Succeeded = false, Errors = new[] { "Passwords must have at least one digit." } });

        var result = await _service.ResetAsync(new ResetPasswordRequestDto { Email = Email, Token = "bad", NewPassword = "weak" });

        Assert.False(result.Succeeded);
        Assert.Contains("Passwords must have at least one digit.", result.Errors);
        await _refreshTokens.DidNotReceiveWithAnyArgs().RevokeAllForUserAsync(default!, default);
    }

    [Fact]
    public async Task Reset_GivesTheGenericMessage_ForAnUnknownAccount()
    {
        _identity.GetUserByEmailAsync("nobody@test.com").Returns((ApplicationUserDto?)null);

        var result = await _service.ResetAsync(new ResetPasswordRequestDto { Email = "nobody@test.com", Token = "tok", NewPassword = "New-Pass@123" });

        Assert.False(result.Succeeded);
        Assert.Contains(PasswordResetService.InvalidLinkMessage, result.Errors);
        await _identity.DidNotReceiveWithAnyArgs().ResetPasswordAsync(default!, default!, default!);
    }
}
