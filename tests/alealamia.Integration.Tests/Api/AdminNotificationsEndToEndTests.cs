using System.Net;
using alealamia.Application.DTOs.Notifications;
using alealamia.Application.DTOs.Projects;
using alealamia.Application.DTOs.Services;
using alealamia.Domain.Constants;
using alealamia.Integration.Tests.Support;

namespace alealamia.Integration.Tests.Api;

/// <summary>
/// Operational events (a client's request, a ticket, a freelancer waiting for approval) notify the admins only:
/// the person who caused the event, and everybody else, receives nothing.
/// </summary>
[Collection(ApiCollection.Name)]
public class AdminNotificationsEndToEndTests
{
    private readonly ApiFixture _api;

    public AdminNotificationsEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ANewProjectRequest_NotifiesTheAdmin_AndNobodyElse()
    {
        var (client, bystander) = await CreateClientAndBystanderAsync();
        var title = "Notify-" + Guid.NewGuid().ToString("N")[..8];
        var adminBefore = await CountAsync(_api.Admin, title);

        var service = await CreateServiceAsync();
        await (await client.PostJsonAsync("api/projects", new
        {
            title,
            description = "Created by the notification tests.",
            hasCustomization = false,
            currency = "EGP",
            services = new[] { new { serviceId = service.Id } }
        })).ExpectAsync(HttpStatusCode.Created);

        Assert.Equal(adminBefore + 1, await CountAsync(_api.Admin, title));
        Assert.Equal(0, await CountAsync(client, title));
        Assert.Equal(0, await CountAsync(bystander, title));
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ANewSupportTicket_NotifiesTheAdmin_AndNotTheSender()
    {
        var (http, _, _) = await _api.RegisterAsync(AppRoles.Freelancer);
        var subject = "Ticket-" + Guid.NewGuid().ToString("N")[..8];
        var adminBefore = await CountAsync(_api.Admin, subject);

        await (await http.PostJsonAsync("api/support/tickets", new { subject, initialMessage = "Help please.", priority = 1 }))
            .ExpectAsync(HttpStatusCode.Created);

        Assert.Equal(adminBefore + 1, await CountAsync(_api.Admin, subject));
        Assert.Equal(0, await CountAsync(http, subject));
    }

    private async Task<(HttpClient Client, HttpClient Bystander)> CreateClientAndBystanderAsync()
    {
        var (client, _, _) = await _api.RegisterAsync(AppRoles.Client);
        await (await client.PostJsonAsync("api/client-profile", new
        {
            businessName = "Notify Business",
            businessType = "Retail",
            websiteUrl = "https://example.com"
        })).ExpectAsync(HttpStatusCode.OK);

        var (bystander, _, _) = await _api.RegisterAsync(AppRoles.Freelancer);
        return (client, bystander);
    }

    private async Task<ServiceDto> CreateServiceAsync()
    {
        var response = await _api.Admin.PostJsonAsync("api/admin/services", new
        {
            name = "Notify service " + Guid.NewGuid().ToString("N")[..8],
            description = "Created by the notification tests."
        });
        await response.ExpectAsync(HttpStatusCode.Created);
        return await response.ReadAsync<ServiceDto>();
    }

    /// <summary>How many of the caller's most recent notifications mention the marker text.</summary>
    private static async Task<int> CountAsync(HttpClient http, string marker)
    {
        var items = await http.GetAsAsync<List<NotificationDto>>("api/notifications?take=100");
        return items.Count(n => n.Message.Contains(marker, StringComparison.Ordinal) || n.Title.Contains(marker, StringComparison.Ordinal));
    }
}
