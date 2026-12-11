using System.Net;
using System.Net.Http.Json;
using alealamia.Application.DTOs.Meetings;
using alealamia.Application.DTOs.Projects;
using alealamia.Application.DTOs.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using alealamia.Integration.Tests.Support;

namespace alealamia.Integration.Tests.Api;

/// <summary>
/// The client journey: browse the catalogue, request a project, follow it while the admin prices and starts it,
/// and propose a meeting. A client only ever sees and changes their own projects.
/// </summary>
[Collection(ApiCollection.Name)]
public class ClientJourneyEndToEndTests
{
    private const int UnderReview = 1;
    private const int PriceSet = 2;
    private const int InProgress = 3;

    private readonly ApiFixture _api;

    public ClientJourneyEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AClient_RequestsAProject_AndFollowsItThroughPricingAndStart()
    {
        var service = await CreateServiceAsync();
        var client = await CreateClientAsync();

        var created = await CreateProjectAsync(client, service.Id);
        Assert.Equal(ProjectStatus.Pending, created.Status);
        Assert.Null(created.FinalPrice);

        var mine = await client.GetAsAsync<List<ProjectDto>>("api/projects");
        Assert.Contains(mine, p => p.Id == created.Id);

        await ChangeStatusAsync(created.Id, UnderReview);
        await ChangeStatusAsync(created.Id, PriceSet, 5000m);
        var started = await ChangeStatusAsync(created.Id, InProgress);
        Assert.Equal(ProjectStatus.InProgress, started.Status);

        var details = await client.GetAsAsync<ProjectDetailsDto>($"api/projects/{created.Id}");
        Assert.Equal(ProjectStatus.InProgress, details.Status);
        Assert.Equal(5000m, details.FinalPrice);
        Assert.Equal(3, details.StatusHistory.Count);
        Assert.Single(details.Services, s => s.ServiceId == service.Id);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheOwnerComesFromTheToken_NotFromTheRequest()
    {
        var service = await CreateServiceAsync();
        var client = await CreateClientAsync();

        var response = await client.PostJsonAsync("api/projects", new
        {
            clientProfileId = 999999,
            title = "Spoofed owner",
            description = "The body names someone else.",
            currency = "EGP",
            services = new[] { new { serviceId = service.Id } }
        });
        await response.ExpectAsync(HttpStatusCode.Created);
        var created = await response.ReadAsync<ProjectDto>();

        Assert.NotEqual(999999, created.ClientProfileId);
        await client.GetAsAsync<ProjectDetailsDto>($"api/projects/{created.Id}");
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AClient_NeverSeesOrChangesAnotherClientsProject()
    {
        var service = await CreateServiceAsync();
        var owner = await CreateClientAsync();
        var other = await CreateClientAsync();
        var project = await CreateProjectAsync(owner, service.Id);

        await (await other.GetAsync($"api/projects/{project.Id}")).ExpectAsync(HttpStatusCode.NotFound);
        await (await other.PutAsJsonAsync($"api/projects/{project.Id}",
            new { title = "Hijacked", description = "Not mine", hasCustomization = false }, ApiJson.Options)).ExpectAsync(HttpStatusCode.NotFound);
        await (await other.PostJsonAsync($"api/projects/{project.Id}/services", new { serviceId = service.Id })).ExpectAsync(HttpStatusCode.NotFound);
        await (await other.DeleteAsync($"api/projects/{project.Id}/services/{service.Id}")).ExpectAsync(HttpStatusCode.NotFound);

        var theirs = await other.GetAsAsync<List<ProjectDto>>("api/projects");
        Assert.DoesNotContain(theirs, p => p.Id == project.Id);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AClient_CanEditAProjectOnlyWhileItIsStillOpen()
    {
        var first = await CreateServiceAsync();
        var second = await CreateServiceAsync();
        var client = await CreateClientAsync();
        var project = await CreateProjectAsync(client, first.Id);

        await (await client.PutAsJsonAsync($"api/projects/{project.Id}",
            new { title = "Better title", description = "Better description", hasCustomization = true }, ApiJson.Options))
            .ExpectAsync(HttpStatusCode.OK);
        await (await client.PostJsonAsync($"api/projects/{project.Id}/services", new { serviceId = second.Id }))
            .ExpectAsync(HttpStatusCode.OK);
        await (await client.DeleteAsync($"api/projects/{project.Id}/services/{second.Id}"))
            .ExpectAsync(HttpStatusCode.NoContent);

        // the last service cannot be removed
        await (await client.DeleteAsync($"api/projects/{project.Id}/services/{first.Id}"))
            .ExpectAsync(HttpStatusCode.Conflict);

        await ChangeStatusAsync(project.Id, UnderReview);
        await ChangeStatusAsync(project.Id, PriceSet, 3000m);

        await (await client.PutAsJsonAsync($"api/projects/{project.Id}",
            new { title = "Too late", description = "Priced already", hasCustomization = false }, ApiJson.Options))
            .ExpectAsync(HttpStatusCode.Conflict);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Payments_AreRecordedByTheAdmin_AndSeenByTheClient()
    {
        var service = await CreateServiceAsync();
        var client = await CreateClientAsync();
        var project = await CreateProjectAsync(client, service.Id);

        // no price yet, so nothing to pay against
        await (await _api.Admin.PatchJsonAsync($"api/admin/projects/{project.Id}/payment", new { paidAmount = 100m }))
            .ExpectAsync(HttpStatusCode.Conflict);

        await ChangeStatusAsync(project.Id, UnderReview);
        await ChangeStatusAsync(project.Id, PriceSet, 5000m);

        await (await _api.Admin.PatchJsonAsync($"api/admin/projects/{project.Id}/payment", new { paidAmount = 2000m }))
            .ExpectAsync(HttpStatusCode.OK);
        var seen = await client.GetAsAsync<ProjectDto>($"api/projects/{project.Id}");
        Assert.Equal(2000m, seen.PaidAmount);

        // more than the price, or a negative amount, is refused
        await (await _api.Admin.PatchJsonAsync($"api/admin/projects/{project.Id}/payment", new { paidAmount = 5001m }))
            .ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PatchJsonAsync($"api/admin/projects/{project.Id}/payment", new { paidAmount = -1m }))
            .ExpectAsync(HttpStatusCode.BadRequest);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AProjectRequest_IsValidated()
    {
        var active = await CreateServiceAsync();
        var inactive = await CreateServiceAsync(active: false);
        var client = await CreateClientAsync();

        await (await client.PostJsonAsync("api/projects", new
        {
            title = "No services", description = "x", currency = "EGP", services = Array.Empty<object>()
        })).ExpectAsync(HttpStatusCode.BadRequest);

        await (await client.PostJsonAsync("api/projects", new
        {
            title = "Bad currency", description = "x", currency = "EGYPT", services = new[] { new { serviceId = active.Id } }
        })).ExpectAsync(HttpStatusCode.BadRequest);

        await (await client.PostJsonAsync("api/projects", new
        {
            title = "Switched-off service", description = "x", currency = "EGP", services = new[] { new { serviceId = inactive.Id } }
        })).ExpectAsync(HttpStatusCode.Conflict);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheAdmin_CannotSkipStatuses_OrPriceWithoutAPrice()
    {
        var service = await CreateServiceAsync();
        var client = await CreateClientAsync();
        var project = await CreateProjectAsync(client, service.Id);

        await (await _api.Admin.PatchJsonAsync($"api/admin/projects/{project.Id}/status", new { newStatus = InProgress }))
            .ExpectAsync(HttpStatusCode.Conflict);

        await ChangeStatusAsync(project.Id, UnderReview);

        await (await _api.Admin.PatchJsonAsync($"api/admin/projects/{project.Id}/status", new { newStatus = PriceSet }))
            .ExpectAsync(HttpStatusCode.BadRequest);

        var history = await _api.Admin.GetAsAsync<List<ProjectStatusHistoryDto>>($"api/admin/projects/{project.Id}/status-history");
        Assert.Single(history);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheAdmin_FindsProjectsByStatus()
    {
        var service = await CreateServiceAsync();
        var client = await CreateClientAsync();
        var project = await CreateProjectAsync(client, service.Id);

        var pending = await _api.Admin.GetAsAsync<List<ProjectDto>>("api/admin/projects?status=0");
        Assert.Contains(pending, p => p.Id == project.Id);

        var all = await _api.Admin.GetAsAsync<List<ProjectDto>>("api/admin/projects");
        Assert.Contains(all, p => p.Id == project.Id);

        await ChangeStatusAsync(project.Id, UnderReview);
        var stillPending = await _api.Admin.GetAsAsync<List<ProjectDto>>("api/admin/projects?status=0");
        Assert.DoesNotContain(stillPending, p => p.Id == project.Id);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Meetings_AreProposedByTheClient_AndAnsweredByTheAdmin()
    {
        var service = await CreateServiceAsync();
        var client = await CreateClientAsync();
        var project = await CreateProjectAsync(client, service.Id);

        var response = await client.PostJsonAsync("api/meetings", new { projectId = project.Id, proposedAt = DateTime.UtcNow.AddDays(2) });
        await response.ExpectAsync(HttpStatusCode.Created);
        var meeting = await response.ReadAsync<MeetingDto>();
        Assert.Equal(MeetingStatus.Pending, meeting.Status);

        var pending = await _api.Admin.GetAsAsync<List<MeetingDto>>("api/admin/meetings");
        Assert.Contains(pending, m => m.Id == meeting.Id);

        await (await _api.Admin.PatchJsonAsync($"api/admin/meetings/{meeting.Id}/review", new { status = (int)MeetingStatus.Accepted, adminNotes = "See you then", meetingUrl = "https://meet.google.com/abc-defg-hij" }))
            .ExpectAsync(HttpStatusCode.OK);

        var mine = await client.GetAsAsync<MeetingDto>($"api/meetings/{meeting.Id}");
        Assert.Equal(MeetingStatus.Accepted, mine.Status);
        Assert.Equal("See you then", mine.AdminNotes);
        Assert.Equal("https://meet.google.com/abc-defg-hij", mine.MeetingUrl);

        // an answered meeting cannot be answered again
        await (await _api.Admin.PatchJsonAsync($"api/admin/meetings/{meeting.Id}/review", new { status = (int)MeetingStatus.Rejected }))
            .ExpectAsync(HttpStatusCode.Conflict);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task MeetingLinks_MustBeHttps_AndPaymentsAreAdminOnly()
    {
        var service = await CreateServiceAsync();
        var client = await CreateClientAsync();
        var project = await CreateProjectAsync(client, service.Id);

        var response = await client.PostJsonAsync("api/meetings", new { projectId = project.Id, proposedAt = DateTime.UtcNow.AddDays(2) });
        var meeting = await response.ReadAsync<MeetingDto>();

        // a link that is not https (javascript:, http:, data:) is refused, so it can never reach a client's browser
        foreach (var bad in new[] { "javascript:alert(1)", "http://meet.example.com/x", "data:text/html,hi", "not a url" })
            await (await _api.Admin.PatchJsonAsync($"api/admin/meetings/{meeting.Id}/review",
                new { status = (int)MeetingStatus.Accepted, meetingUrl = bad })).ExpectAsync(HttpStatusCode.BadRequest);

        // a client can neither review a meeting nor record a payment
        await (await client.PatchJsonAsync($"api/admin/meetings/{meeting.Id}/review",
            new { status = (int)MeetingStatus.Accepted, meetingUrl = "https://meet.google.com/x" })).ExpectAsync(HttpStatusCode.Forbidden);
        await (await client.PatchJsonAsync($"api/admin/projects/{project.Id}/payment", new { paidAmount = 1m }))
            .ExpectAsync(HttpStatusCode.Forbidden);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Meetings_NeedAFutureTime_AndAProjectOfTheClient()
    {
        var service = await CreateServiceAsync();
        var owner = await CreateClientAsync();
        var other = await CreateClientAsync();
        var project = await CreateProjectAsync(owner, service.Id);

        await (await owner.PostJsonAsync("api/meetings", new { projectId = project.Id, proposedAt = DateTime.UtcNow.AddDays(-1) }))
            .ExpectAsync(HttpStatusCode.BadRequest);

        await (await other.PostJsonAsync("api/meetings", new { projectId = project.Id, proposedAt = DateTime.UtcNow.AddDays(1) }))
            .ExpectAsync(HttpStatusCode.NotFound);

        var created = await owner.PostJsonAsync("api/meetings", new { projectId = project.Id, proposedAt = DateTime.UtcNow.AddDays(1) });
        var meeting = await (await created.ExpectAsync(HttpStatusCode.Created)).ReadAsync<MeetingDto>();
        await (await other.GetAsync($"api/meetings/{meeting.Id}")).ExpectAsync(HttpStatusCode.NotFound);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheCatalogue_ShowsOnlyActiveServices_ToSignedInUsers()
    {
        var active = await CreateServiceAsync();
        var inactive = await CreateServiceAsync(active: false);
        var client = await CreateClientAsync();

        var catalogue = await client.GetAsAsync<List<ServiceDto>>("api/services");
        Assert.Contains(catalogue, s => s.Id == active.Id);
        Assert.DoesNotContain(catalogue, s => s.Id == inactive.Id);

        await (await client.GetAsync($"api/services/{inactive.Id}")).ExpectAsync(HttpStatusCode.NotFound);

        using var anonymous = _api.CreateAnonymousClient();
        await (await anonymous.GetAsync("api/services")).ExpectAsync(HttpStatusCode.Unauthorized);

        var adminView = await _api.Admin.GetAsAsync<List<ServiceDto>>("api/admin/services");
        Assert.Contains(adminView, s => s.Id == inactive.Id);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Roles_AreEnforced()
    {
        var client = await CreateClientAsync();
        var freelancer = await _api.CreateFreelancerAsync(await _api.CreateWorldAsync());
        using var anonymous = _api.CreateAnonymousClient();

        await (await anonymous.GetAsync("api/projects")).ExpectAsync(HttpStatusCode.Unauthorized);
        await (await freelancer.Http.GetAsync("api/projects")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await _api.Admin.GetAsync("api/projects")).ExpectAsync(HttpStatusCode.Forbidden);

        await (await client.GetAsync("api/admin/projects")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await freelancer.Http.GetAsync("api/admin/projects")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await client.GetAsync("api/admin/meetings")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await client.PostJsonAsync("api/admin/services", new { name = "x", description = "x" })).ExpectAsync(HttpStatusCode.Forbidden);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AClientWithoutAProfile_IsAskedToCompleteIt()
    {
        var (http, _, _) = await _api.RegisterAsync(AppRoles.Client);

        await (await http.GetAsync("api/projects")).ExpectAsync(HttpStatusCode.Forbidden);
    }

    // ---------- Helpers ----------

    private async Task<HttpClient> CreateClientAsync()
    {
        var (http, _, _) = await _api.RegisterAsync(AppRoles.Client);
        await (await http.PostJsonAsync("api/client-profile", new
        {
            businessName = "Test Business",
            businessType = "Retail",
            websiteUrl = "https://example.com"
        })).ExpectAsync(HttpStatusCode.OK);
        return http;
    }

    private async Task<ServiceDto> CreateServiceAsync(bool active = true)
    {
        var response = await _api.Admin.PostJsonAsync("api/admin/services", new
        {
            name = "E2E service " + Guid.NewGuid().ToString("N")[..8],
            description = "Created by the client journey tests."
        });
        await response.ExpectAsync(HttpStatusCode.Created);
        var service = await response.ReadAsync<ServiceDto>();

        if (!active)
            await (await _api.Admin.DeleteAsync($"api/admin/services/{service.Id}")).ExpectAsync(HttpStatusCode.NoContent);

        return service;
    }

    private static async Task<ProjectDto> CreateProjectAsync(HttpClient client, int serviceId)
    {
        var response = await client.PostJsonAsync("api/projects", new
        {
            title = "E2E project",
            description = "Created by the client journey tests.",
            hasCustomization = false,
            currency = "EGP",
            services = new[] { new { serviceId } }
        });
        await response.ExpectAsync(HttpStatusCode.Created);
        return await response.ReadAsync<ProjectDto>();
    }

    private async Task<ProjectDto> ChangeStatusAsync(int projectId, int newStatus, decimal? finalPrice = null)
    {
        var response = await _api.Admin.PatchJsonAsync($"api/admin/projects/{projectId}/status", new { newStatus, finalPrice, notes = "E2E" });
        await response.ExpectAsync(HttpStatusCode.OK);
        return await response.ReadAsync<ProjectDto>();
    }
}
