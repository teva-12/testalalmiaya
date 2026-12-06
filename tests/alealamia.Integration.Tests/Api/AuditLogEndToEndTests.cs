using System.Net;
using alealamia.Application.DTOs;
using alealamia.Application.DTOs.Common;
using alealamia.Domain.Constants;
using alealamia.Integration.Tests.Support;

namespace alealamia.Integration.Tests.Api;

/// <summary>The audit log records successful changes by signed-in people, and nothing else.</summary>
[Collection(ApiCollection.Name)]
public class AuditLogEndToEndTests
{
    private readonly ApiFixture _api;

    public AuditLogEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ASuccessfulChange_IsRecorded_WithWhoAndWhat_ButReadsAndFailuresAreNot()
    {
        var before = await TotalAsync("POST");

        // Refused (400): nothing is recorded.
        await (await _api.Admin.PostJsonAsync("api/admin/solutions", Body("Not A Slug"))).ExpectAsync(HttpStatusCode.BadRequest);
        Assert.Equal(before, await TotalAsync("POST"));

        // A read is not recorded.
        await (await _api.Admin.GetAsync("api/admin/solutions")).ExpectAsync(HttpStatusCode.OK);
        Assert.Equal(before, await TotalAsync("POST"));

        // A successful change is.
        var slug = "audit-" + Guid.NewGuid().ToString("N")[..10];
        await (await _api.Admin.PostJsonAsync("api/admin/solutions", Body(slug))).ExpectAsync(HttpStatusCode.Created);

        var page = await _api.Admin.GetAsAsync<PagedResultDto<AuditLogDto>>("api/admin/audit-logs?Method=POST&Page=1&PageSize=1");
        Assert.Equal(before + 1, page.TotalCount);

        var latest = Assert.Single(page.Items);
        Assert.Equal("POST", latest.Method);
        Assert.Equal("AdminSolutions.Create", latest.Action);
        Assert.Equal("/api/admin/solutions", latest.Path);
        Assert.Equal(201, latest.StatusCode);
        Assert.Equal(AppRoles.Admin, latest.Role);
        Assert.False(string.IsNullOrWhiteSpace(latest.UserId));
        Assert.False(string.IsNullOrWhiteSpace(latest.UserEmail));
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task OnlyTheAdmin_CanReadTheAuditLog()
    {
        var (client, _, _) = await _api.RegisterAsync(AppRoles.Client);
        using var visitor = _api.CreateAnonymousClient();

        await (await client.GetAsync("api/admin/audit-logs")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await visitor.GetAsync("api/admin/audit-logs")).ExpectAsync(HttpStatusCode.Unauthorized);
    }

    private async System.Threading.Tasks.Task<int> TotalAsync(string method)
        => (await _api.Admin.GetAsAsync<PagedResultDto<AuditLogDto>>($"api/admin/audit-logs?Method={method}&Page=1&PageSize=1")).TotalCount;

    private static object Body(string slug) => new
    {
        slug,
        name = "Audit solution",
        tagline = "Audit",
        description = "Created by the audit log tests.",
        features = new[] { "One" },
        sortOrder = 1,
        isActive = true
    };
}
