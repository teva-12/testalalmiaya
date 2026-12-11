using System.Net;
using alealamia.Application.DTOs.Services;
using alealamia.Application.DTOs.Solutions;
using alealamia.Domain.Constants;
using alealamia.Integration.Tests.Support;

namespace alealamia.Integration.Tests.Api;

/// <summary>The solutions catalogue: public to read, admin only to change.</summary>
[Collection(ApiCollection.Name)]
public class SolutionsEndToEndTests
{
    private readonly ApiFixture _api;

    public SolutionsEndToEndTests(ApiFixture api)
    {
        _api = api;
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task ASolutionCreatedByTheAdmin_IsVisibleToAnonymousVisitors_UntilItIsSwitchedOff()
    {
        var slug = NewSlug();
        var serviceId = await CreateServiceAsync();

        var created = await (await _api.Admin.PostJsonAsync("api/admin/solutions", Body(slug, serviceId)))
            .ExpectAsync(HttpStatusCode.Created);
        var solution = await created.ReadAsync<SolutionDto>();
        Assert.Equal(new[] { "Fast checkout", "Works offline" }, solution.Features);
        Assert.Equal(serviceId, solution.ServiceId);
        Assert.Equal(12000m, solution.Price);
        Assert.Equal(3500m, solution.CustomizationPrice);
        Assert.Equal(800m, solution.MonthlyFee);
        Assert.Equal("نظام كاشير", solution.NameAr);
        Assert.Equal(new[] { "شاشة طلبات", "تقارير" }, solution.FeaturesAr);
        Assert.Equal("restaurant", solution.Category);

        using var visitor = _api.CreateAnonymousClient();
        var bySlug = await (await visitor.GetAsync($"api/solutions/{slug}")).ExpectAsync(HttpStatusCode.OK);
        Assert.Equal(solution.Id, (await bySlug.ReadAsync<SolutionDto>()).Id);
        Assert.Contains(await visitor.GetAsAsync<List<SolutionDto>>("api/solutions"), s => s.Id == solution.Id);

        await (await _api.Admin.DeleteAsync($"api/admin/solutions/{solution.Id}")).ExpectAsync(HttpStatusCode.NoContent);

        Assert.Equal(HttpStatusCode.NotFound, (await visitor.GetAsync($"api/solutions/{slug}")).StatusCode);
        Assert.DoesNotContain(await visitor.GetAsAsync<List<SolutionDto>>("api/solutions"), s => s.Id == solution.Id);
        Assert.Contains(await _api.Admin.GetAsAsync<List<SolutionDto>>("api/admin/solutions"), s => s.Id == solution.Id && !s.IsActive);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task TheAdmin_CanEditASolution_ButNotReuseASlug_OrPointAtAMissingService()
    {
        var first = await CreateAsync(NewSlug());
        var second = await CreateAsync(NewSlug());

        // A slug already used by another solution is a conflict.
        await (await _api.Admin.PutJsonAsync($"api/admin/solutions/{second.Id}", Body(first.Slug)))
            .ExpectAsync(HttpStatusCode.Conflict);

        // A service that does not exist is refused.
        await (await _api.Admin.PostJsonAsync("api/admin/solutions", Body(NewSlug(), serviceId: 999_999)))
            .ExpectAsync(HttpStatusCode.BadRequest);

        // Editing keeps the slug of the solution itself.
        var edited = await (await _api.Admin.PutJsonAsync($"api/admin/solutions/{first.Id}", Body(first.Slug, name: "Renamed")))
            .ExpectAsync(HttpStatusCode.OK);
        Assert.Equal("Renamed", (await edited.ReadAsync<SolutionDto>()).Name);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task InvalidSolutions_AreRefused()
    {
        await (await _api.Admin.PostJsonAsync("api/admin/solutions", Body("Not A Slug"))).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync("api/admin/solutions", Body(NewSlug(), demoUrl: "javascript:alert(1)"))).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync("api/admin/solutions", Body(NewSlug(), name: " "))).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync("api/admin/solutions", new { slug = NewSlug(), name = "x", tagline = "x", description = "x", price = -1 })).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PostJsonAsync("api/admin/solutions", new { slug = NewSlug(), name = "x", tagline = "x", description = "x", category = "spaceships" })).ExpectAsync(HttpStatusCode.BadRequest);
        await (await _api.Admin.PutJsonAsync("api/admin/solutions/999999", Body(NewSlug()))).ExpectAsync(HttpStatusCode.NotFound);
    }

    [SqlServerFact]
    public async System.Threading.Tasks.Task OnlyTheAdmin_CanManageTheCatalogue()
    {
        var (client, _, _) = await _api.RegisterAsync(AppRoles.Client);
        using var visitor = _api.CreateAnonymousClient();

        await (await client.PostJsonAsync("api/admin/solutions", Body(NewSlug()))).ExpectAsync(HttpStatusCode.Forbidden);
        await (await client.GetAsync("api/admin/solutions")).ExpectAsync(HttpStatusCode.Forbidden);
        await (await visitor.PostJsonAsync("api/admin/solutions", Body(NewSlug()))).ExpectAsync(HttpStatusCode.Unauthorized);
    }

    private async Task<SolutionDto> CreateAsync(string slug)
    {
        var response = await _api.Admin.PostJsonAsync("api/admin/solutions", Body(slug));
        await response.ExpectAsync(HttpStatusCode.Created);
        return await response.ReadAsync<SolutionDto>();
    }

    private async Task<int> CreateServiceAsync()
    {
        var response = await _api.Admin.PostJsonAsync("api/admin/services", new
        {
            name = "Solution service " + Guid.NewGuid().ToString("N")[..8],
            description = "Created by the solutions tests."
        });
        await response.ExpectAsync(HttpStatusCode.Created);
        return (await response.ReadAsync<ServiceDto>()).Id;
    }

    private static string NewSlug() => "sol-" + Guid.NewGuid().ToString("N")[..10];

    private static object Body(string slug, int? serviceId = null, string name = "Cashier system", string? demoUrl = null) => new
    {
        slug,
        name,
        tagline = "Sell faster",
        description = "A complete cashier system.",
        features = new[] { " Fast checkout ", "Works offline", "  " },
        demoUrl,
        price = 12000m,
        customizationPrice = 3500m,
        monthlyFee = 800m,
        nameAr = "نظام كاشير",
        featuresAr = new[] { "شاشة طلبات", "تقارير" },
        category = "restaurant",
        serviceId,
        sortOrder = 5,
        isActive = true
    };
}
