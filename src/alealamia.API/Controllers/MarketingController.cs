using alealamia.API.Helpers.Extensions;
using alealamia.Application.DTOs.MarketingPackages;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers;

/// <summary>The marketing packages anyone signed in can browse. Inactive packages stay hidden from non-admins.</summary>
[ApiController]
[Route("api/marketing/packages")]
[Authorize]
public class MarketingPackagesController : ControllerBase
{
    private readonly IMarketingPackageService _packages;

    public MarketingPackagesController(IMarketingPackageService packages)
    {
        _packages = packages;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MarketingPackageDto>>> GetActive()
        => Ok(await _packages.GetAllAsync(activeOnly: true));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MarketingPackageDto>> GetById(int id)
    {
        var package = await _packages.GetByIdAsync(id);
        return package is null || (!package.IsActive && !User.IsInRole(AppRoles.Admin)) ? NotFound() : Ok(package);
    }
}

[ApiController]
[Route("api/admin/marketing/packages")]
[Authorize(Roles = AppRoles.Admin)]
public class AdminMarketingPackagesController : ControllerBase
{
    private readonly IMarketingPackageService _packages;

    public AdminMarketingPackagesController(IMarketingPackageService packages)
    {
        _packages = packages;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MarketingPackageDto>>> GetAll()
        => Ok(await _packages.GetAllAsync(activeOnly: false));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MarketingPackageDto>> GetById(int id)
    {
        var package = await _packages.GetByIdAsync(id);
        return package is null ? NotFound() : Ok(package);
    }

    [HttpPost]
    public async Task<ActionResult<MarketingPackageDto>> Create([FromBody] CreateMarketingPackageDto dto)
    {
        var created = await _packages.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<MarketingPackageDto>> Update(int id, [FromBody] UpdateMarketingPackageDto dto)
        => Ok(await _packages.UpdateAsync(id, dto));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Deactivate(int id)
    {
        await _packages.DeactivateAsync(id);
        return NoContent();
    }

    [HttpPost("{id:int}/items")]
    public async Task<ActionResult<MarketingPackageItemDto>> AddItem(int id, [FromBody] CreateMarketingPackageItemDto dto)
    {
        dto.MarketingPackageId = id;
        return StatusCode(StatusCodes.Status201Created, await _packages.AddItemAsync(dto));
    }

    [HttpPut("items/{itemId:int}")]
    public async Task<ActionResult<MarketingPackageItemDto>> UpdateItem(int itemId, [FromBody] UpdateMarketingPackageItemDto dto)
        => Ok(await _packages.UpdateItemAsync(itemId, dto));

    [HttpDelete("items/{itemId:int}")]
    public async Task<IActionResult> DeactivateItem(int itemId)
    {
        await _packages.DeactivateItemAsync(itemId);
        return NoContent();
    }
}

/// <summary>A client buys a package for their own project. The price and the items are copied at purchase time (BR-16).</summary>
[ApiController]
[Route("api/projects/{projectId:int}/marketing")]
[Authorize(Roles = AppRoles.Client)]
public class ProjectMarketingController : ControllerBase
{
    private readonly IProjectMarketingPackageService _subscriptions;
    private readonly IProjectService _projects;
    private readonly IClientProfileService _clientProfiles;
    private readonly IAdminNotifier _adminNotifier;

    public ProjectMarketingController(
        IProjectMarketingPackageService subscriptions,
        IProjectService projects,
        IClientProfileService clientProfiles,
        IAdminNotifier adminNotifier)
    {
        _subscriptions = subscriptions;
        _projects = projects;
        _clientProfiles = clientProfiles;
        _adminNotifier = adminNotifier;
    }

    [HttpPost]
    public async Task<ActionResult<ProjectMarketingPackageDto>> Purchase(int projectId, [FromBody] PurchaseMarketingPackageRequest request)
    {
        if (!await OwnsAsync(projectId))
            return NotFound();

        // The start date is decided by the server: the subscription starts now and lasts the package's duration.
        var created = await _subscriptions.PurchaseAsync(new PurchaseMarketingPackageDto
        {
            ProjectId = projectId,
            MarketingPackageId = request.MarketingPackageId,
            Platforms = request.Platforms
        });
        await _adminNotifier.NotifyAdminsAsync("New marketing subscription",
            $"A client subscribed project #{projectId} to \"{created.PackageName}\".", NotificationType.ProjectUpdate);
        return CreatedAtAction(nameof(GetById), new { projectId, id = created.Id }, created);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProjectMarketingPackageDto>>> GetByProject(int projectId)
        => await OwnsAsync(projectId) ? Ok(await _subscriptions.GetByProjectAsync(projectId)) : NotFound();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProjectMarketingPackageDto>> GetById(int projectId, int id)
    {
        if (!await OwnsAsync(projectId))
            return NotFound();

        var subscription = await _subscriptions.GetByIdAsync(id);
        return subscription is null || subscription.ProjectId != projectId ? NotFound() : Ok(subscription);
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int projectId, int id)
    {
        if (!await OwnsAsync(projectId))
            return NotFound();

        var subscription = await _subscriptions.GetByIdAsync(id);
        if (subscription is null || subscription.ProjectId != projectId)
            return NotFound();

        await _subscriptions.CancelAsync(id);
        return NoContent();
    }

    private async Task<bool> OwnsAsync(int projectId)
        => await _projects.GetOwnedProjectAsync(projectId, await _clientProfiles.GetClientProfileIdAsync(User)) is not null;
}

[ApiController]
[Authorize(Roles = AppRoles.Admin)]
public class AdminMarketingController : ControllerBase
{
    private readonly IProjectMarketingPackageService _subscriptions;

    public AdminMarketingController(IProjectMarketingPackageService subscriptions)
    {
        _subscriptions = subscriptions;
    }

    [HttpGet("api/admin/projects/{projectId:int}/marketing")]
    public async Task<ActionResult<IEnumerable<ProjectMarketingPackageDto>>> GetByProject(int projectId)
        => Ok(await _subscriptions.GetByProjectAsync(projectId));

    [HttpPost("api/admin/marketing/subscriptions/{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        await _subscriptions.CancelAsync(id);
        return NoContent();
    }
}
