using System.Net;
using alealamia.Application.DTOs.Notifications;
using alealamia.Application.DTOs.Projects;
using alealamia.Application.DTOs.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using alealamia.Integration.Tests.Support;

namespace alealamia.Integration.Tests.Api;

/// <summary>Decisions made by the admin reach only the client or freelancer they concern.</summary>
[Collection(ApiCollection.Name)]
public class UserNotificationsEndToEndTests
{
    private readonly ApiFixture _api;

    public UserNotificationsEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task APrice_NotifiesTheOwnerClient_AndNobodyElse()
    {
        var (client, _, _) = await _api.RegisterAsync(AppRoles.Client);
        await (await client.PostJsonAsync("api/client-profile", new
        {
            businessName = "Price Business",
            businessType = "Retail",
            websiteUrl = "https://example.com"
        })).ExpectAsync(HttpStatusCode.OK);
        var (bystander, _, _) = await _api.RegisterAsync(AppRoles.Client);

        var title = "Priced-" + Guid.NewGuid().ToString("N")[..8];
        var service = await (await _api.Admin.PostJsonAsync("api/admin/services", new
        {
            name = "Priced service " + Guid.NewGuid().ToString("N")[..8],
            description = "Created by the notification tests."
        })).ExpectAsync(HttpStatusCode.Created);
        var serviceId = (await service.ReadAsync<ServiceDto>()).Id;

        var created = await (await client.PostJsonAsync("api/projects", new
        {
            title,
            description = "Created by the notification tests.",
            hasCustomization = false,
            currency = "EGP",
            services = new[] { new { serviceId } }
        })).ExpectAsync(HttpStatusCode.Created);
        var projectId = (await created.ReadAsync<ProjectDto>()).Id;

        await (await _api.Admin.PatchJsonAsync($"api/admin/projects/{projectId}/status", new { newStatus = ProjectStatus.UnderReview }))
            .ExpectAsync(HttpStatusCode.OK);
        await (await _api.Admin.PatchJsonAsync($"api/admin/projects/{projectId}/status", new { newStatus = ProjectStatus.PriceSet, finalPrice = 4200 }))
            .ExpectAsync(HttpStatusCode.OK);

        var mine = await client.GetAsAsync<List<NotificationDto>>("api/notifications?take=100");
        Assert.Contains(mine, n => n.Title == "Your project has a price" && n.Message.Contains(title) && n.Message.Contains("4200"));
        Assert.Contains(mine, n => n.Title == "Your project was updated" && n.Message.Contains(title));

        var others = await bystander.GetAsAsync<List<NotificationDto>>("api/notifications?take=100");
        Assert.DoesNotContain(others, n => n.Message.Contains(title));
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ApprovingAFreelancer_NotifiesThatFreelancer_AndNobodyElse()
    {
        var world = await _api.CreateWorldAsync();
        var waiting = await _api.CreateFreelancerAsync(world, approve: false);
        var other = await _api.CreateFreelancerAsync(world, approve: false);

        await (await _api.Admin.PatchEmptyAsync($"api/admin/freelancers/{waiting.ProfileId}/approve"))
            .ExpectAsync(HttpStatusCode.OK);

        var mine = await waiting.Http.GetAsAsync<List<NotificationDto>>("api/notifications?take=100");
        Assert.Contains(mine, n => n.Title == "Your profile was approved");

        var others = await other.Http.GetAsAsync<List<NotificationDto>>("api/notifications?take=100");
        Assert.DoesNotContain(others, n => n.Title == "Your profile was approved");
    }
}
