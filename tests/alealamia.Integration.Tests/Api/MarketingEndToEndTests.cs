using System.Net;
using System.Net.Http.Json;
using alealamia.Application.DTOs.MarketingPackages;
using alealamia.Application.DTOs.Projects;
using alealamia.Application.DTOs.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using alealamia.Integration.Tests.Support;

namespace alealamia.Integration.Tests.Api;

[Collection(ApiCollection.Name)]
public class MarketingEndToEndTests
{
    private readonly ApiFixture _api;

    public MarketingEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AClientBuysAPackage_AndKeepsTheCopyEvenWhenTheOriginalChanges()
    {
        var package = await CreatePackageAsync(price: 3000m);
        var (client, project) = await ClientWithProjectAsync();

        var created = await client.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = package.Id });
        await created.ExpectAsync(HttpStatusCode.Created);
        var subscription = await created.ReadAsync<ProjectMarketingPackageDto>();

        Assert.Equal(3000m, subscription.PriceAtPurchase);
        Assert.Equal(MarketingSubscriptionStatus.Active, subscription.Status);
        Assert.Equal(subscription.StartDate.AddMonths(6), subscription.EndDate);
        Assert.Equal("Posts", Assert.Single(subscription.Items).NameSnapshot);

        // the admin edits the package: price, item name, and finally retires it
        await (await _api.Admin.PutAsJsonAsync($"api/admin/marketing/packages/{package.Id}",
            new { name = package.Name, description = "New", durationMonths = 6, defaultPrice = 9999m, isActive = true }, ApiJson.Options))
            .ExpectAsync(HttpStatusCode.OK);
        await (await _api.Admin.PutAsJsonAsync($"api/admin/marketing/packages/items/{package.Items[0].Id}",
            new { name = "Renamed", description = "x", defaultQuantity = 99, isActive = true }, ApiJson.Options))
            .ExpectAsync(HttpStatusCode.OK);
        await (await _api.Admin.DeleteAsync($"api/admin/marketing/packages/{package.Id}")).ExpectAsync(HttpStatusCode.NoContent);

        var again = await client.GetAsAsync<ProjectMarketingPackageDto>($"api/projects/{project.Id}/marketing/{subscription.Id}");
        Assert.Equal(3000m, again.PriceAtPurchase);
        var item = Assert.Single(again.Items);
        Assert.Equal("Posts", item.NameSnapshot);
        Assert.Equal(12, item.Quantity);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheCatalogue_ShowsOnlyActivePackagesToClients()
    {
        var package = await CreatePackageAsync();
        var (client, _) = await ClientWithProjectAsync();

        Assert.Contains(await client.GetAsAsync<List<MarketingPackageDto>>("api/marketing/packages"), p => p.Id == package.Id);
        await (await client.GetAsync($"api/marketing/packages/{package.Id}")).ExpectAsync(HttpStatusCode.OK);

        await (await _api.Admin.DeleteAsync($"api/admin/marketing/packages/{package.Id}")).ExpectAsync(HttpStatusCode.NoContent);

        Assert.DoesNotContain(await client.GetAsAsync<List<MarketingPackageDto>>("api/marketing/packages"), p => p.Id == package.Id);
        await (await client.GetAsync($"api/marketing/packages/{package.Id}")).ExpectAsync(HttpStatusCode.NotFound);
        Assert.Contains(await _api.Admin.GetAsAsync<List<MarketingPackageDto>>("api/admin/marketing/packages"), p => p.Id == package.Id && !p.IsActive);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task APackageThatIsNotAvailable_OrAlreadyActive_CannotBeBought()
    {
        var package = await CreatePackageAsync();
        var (client, project) = await ClientWithProjectAsync();

        await (await client.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = package.Id })).ExpectAsync(HttpStatusCode.Created);
        await (await client.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = package.Id })).ExpectAsync(HttpStatusCode.Conflict);

        var retired = await CreatePackageAsync();
        await (await _api.Admin.DeleteAsync($"api/admin/marketing/packages/{retired.Id}")).ExpectAsync(HttpStatusCode.NoContent);
        await (await client.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = retired.Id })).ExpectAsync(HttpStatusCode.Conflict);

        await (await client.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = 999999 })).ExpectAsync(HttpStatusCode.NotFound);
        await (await client.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = 0 })).ExpectAsync(HttpStatusCode.BadRequest);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ASubscription_CanBeCancelledOnce_ByItsOwnerOrTheAdmin()
    {
        var package = await CreatePackageAsync();
        var (client, project) = await ClientWithProjectAsync();
        var subscription = await BuyAsync(client, project.Id, package.Id);

        await (await client.PostAsync($"api/projects/{project.Id}/marketing/{subscription.Id}/cancel", null)).ExpectAsync(HttpStatusCode.NoContent);
        Assert.Equal(MarketingSubscriptionStatus.Cancelled,
            (await client.GetAsAsync<ProjectMarketingPackageDto>($"api/projects/{project.Id}/marketing/{subscription.Id}")).Status);
        await (await client.PostAsync($"api/projects/{project.Id}/marketing/{subscription.Id}/cancel", null)).ExpectAsync(HttpStatusCode.Conflict);

        // after a cancellation the same package can be bought again, and the admin can cancel that one
        var second = await BuyAsync(client, project.Id, package.Id);
        await (await _api.Admin.PostAsync($"api/admin/marketing/subscriptions/{second.Id}/cancel", null)).ExpectAsync(HttpStatusCode.NoContent);
        Assert.Equal(2, (await _api.Admin.GetAsAsync<List<ProjectMarketingPackageDto>>($"api/admin/projects/{project.Id}/marketing")).Count);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AnotherClientCannotSeeOrTouchTheSubscription()
    {
        var package = await CreatePackageAsync();
        var (owner, project) = await ClientWithProjectAsync();
        var (stranger, _) = await ClientWithProjectAsync();
        var subscription = await BuyAsync(owner, project.Id, package.Id);

        await (await stranger.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = package.Id })).ExpectAsync(HttpStatusCode.NotFound);
        await (await stranger.GetAsync($"api/projects/{project.Id}/marketing")).ExpectAsync(HttpStatusCode.NotFound);
        await (await stranger.GetAsync($"api/projects/{project.Id}/marketing/{subscription.Id}")).ExpectAsync(HttpStatusCode.NotFound);
        await (await stranger.PostAsync($"api/projects/{project.Id}/marketing/{subscription.Id}/cancel", null)).ExpectAsync(HttpStatusCode.NotFound);

        // a subscription id under a project that is not its own is not found either
        var (_, otherProject) = await ClientWithProjectAsync();
        await (await owner.GetAsync($"api/projects/{otherProject.Id}/marketing/{subscription.Id}")).ExpectAsync(HttpStatusCode.NotFound);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task APackagePricedPerPlatform_CostsPlatformsTimesThePrice()
    {
        var created = await _api.Admin.PostJsonAsync("api/admin/marketing/packages", new
        {
            name = "Per platform " + Guid.NewGuid().ToString("N")[..8],
            durationMonths = 3,
            defaultPrice = 0,
            pricePerPlatform = 5000m
        });
        await created.ExpectAsync(HttpStatusCode.Created);
        var package = await created.ReadAsync<MarketingPackageDto>();
        Assert.Equal(5000m, package.PricePerPlatform);

        var (client, project) = await ClientWithProjectAsync();

        // at least one platform is required, and only supported platforms are accepted
        await (await client.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = package.Id }))
            .ExpectAsync(HttpStatusCode.BadRequest);
        await (await client.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = package.Id, platforms = new[] { "myspace" } }))
            .ExpectAsync(HttpStatusCode.BadRequest);

        // duplicates and letter case do not change the total
        var bought = await client.PostJsonAsync($"api/projects/{project.Id}/marketing",
            new { marketingPackageId = package.Id, platforms = new[] { "Facebook", "instagram", "facebook", "tiktok" } });
        await bought.ExpectAsync(HttpStatusCode.Created);
        var subscription = await bought.ReadAsync<ProjectMarketingPackageDto>();
        Assert.Equal(15000m, subscription.PriceAtPurchase);
        Assert.Equal(new[] { "facebook", "instagram", "tiktok" }, subscription.Platforms);

        // the admin raises the price afterwards; the subscription keeps what was agreed
        await (await _api.Admin.PutAsJsonAsync($"api/admin/marketing/packages/{package.Id}",
            new { name = package.Name, durationMonths = 3, defaultPrice = 0, pricePerPlatform = 9000m, isActive = true }, ApiJson.Options))
            .ExpectAsync(HttpStatusCode.OK);
        var again = await client.GetAsAsync<ProjectMarketingPackageDto>($"api/projects/{project.Id}/marketing/{subscription.Id}");
        Assert.Equal(15000m, again.PriceAtPurchase);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task AFlatPricePackage_IgnoresPlatforms()
    {
        var package = await CreatePackageAsync(price: 3000m);
        var (client, project) = await ClientWithProjectAsync();

        var bought = await client.PostJsonAsync($"api/projects/{project.Id}/marketing",
            new { marketingPackageId = package.Id, platforms = new[] { "facebook" } });
        await bought.ExpectAsync(HttpStatusCode.Created);
        var subscription = await bought.ReadAsync<ProjectMarketingPackageDto>();
        Assert.Equal(3000m, subscription.PriceAtPurchase);
        Assert.Empty(subscription.Platforms);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task Rules_ForRolesAndInput()
    {
        var (client, project) = await ClientWithProjectAsync();
        var freelancer = await _api.CreateFreelancerAsync(await _api.CreateWorldAsync());

        await (await client.PostJsonAsync("api/admin/marketing/packages", new { name = "x", durationMonths = 6, defaultPrice = 1 })).ExpectAsync(HttpStatusCode.Forbidden);
        await (await freelancer.Http.PostJsonAsync($"api/projects/{project.Id}/marketing", new { marketingPackageId = 1 })).ExpectAsync(HttpStatusCode.Forbidden);
        await (await _api.Admin.PostJsonAsync("api/admin/marketing/packages", new { name = "", durationMonths = 6, defaultPrice = 1 })).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync("api/admin/marketing/packages", new { name = "x", durationMonths = 0, defaultPrice = 1 })).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync("api/admin/marketing/packages", new { name = "x", durationMonths = 6, defaultPrice = -5 })).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync("api/admin/marketing/packages", new { name = new string('n', 151), durationMonths = 6, defaultPrice = 1 })).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync("api/admin/marketing/packages/999999/items", new { name = "Posts", defaultQuantity = 1 })).ExpectAsync(HttpStatusCode.NotFound);
        await (await _api.Admin.PostJsonAsync("api/admin/marketing/packages/1/items", new { name = "Posts", defaultQuantity = 0 })).ExpectAsync(HttpStatusCode.BadRequest);
    }

    // ---------- helpers ----------

    private async System.Threading.Tasks.Task<MarketingPackageDto> CreatePackageAsync(decimal price = 1500m)
    {
        var created = await _api.Admin.PostJsonAsync("api/admin/marketing/packages", new
        {
            name = "E2E package " + Guid.NewGuid().ToString("N")[..8],
            description = "Created by the marketing tests.",
            durationMonths = 6,
            defaultPrice = price
        });
        await created.ExpectAsync(HttpStatusCode.Created);
        var package = await created.ReadAsync<MarketingPackageDto>();

        await (await _api.Admin.PostJsonAsync($"api/admin/marketing/packages/{package.Id}/items", new { name = "Posts", description = "Per month", defaultQuantity = 12 }))
            .ExpectAsync(HttpStatusCode.Created);
        return await _api.Admin.GetAsAsync<MarketingPackageDto>($"api/admin/marketing/packages/{package.Id}");
    }

    private async System.Threading.Tasks.Task<(HttpClient Client, ProjectDto Project)> ClientWithProjectAsync()
    {
        var (http, _, _) = await _api.RegisterAsync(AppRoles.Client);
        await (await http.PostJsonAsync("api/client-profile", new { businessName = "Test Business", businessType = "Retail", websiteUrl = "https://example.com" }))
            .ExpectAsync(HttpStatusCode.OK);

        var service = await (await _api.Admin.PostJsonAsync("api/admin/services", new { name = "E2E service " + Guid.NewGuid().ToString("N")[..8], description = "x" }))
            .ReadAsync<ServiceDto>();
        var created = await http.PostJsonAsync("api/projects", new
        {
            title = "E2E project",
            description = "Created by the marketing tests.",
            hasCustomization = false,
            currency = "EGP",
            services = new[] { new { serviceId = service.Id } }
        });
        await created.ExpectAsync(HttpStatusCode.Created);
        return (http, await created.ReadAsync<ProjectDto>());
    }

    private static async System.Threading.Tasks.Task<ProjectMarketingPackageDto> BuyAsync(HttpClient client, int projectId, int packageId)
    {
        var response = await client.PostJsonAsync($"api/projects/{projectId}/marketing", new { marketingPackageId = packageId });
        await response.ExpectAsync(HttpStatusCode.Created);
        return await response.ReadAsync<ProjectMarketingPackageDto>();
    }
}
