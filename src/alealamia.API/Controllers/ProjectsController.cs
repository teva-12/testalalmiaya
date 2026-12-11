using alealamia.API.Helpers.Extensions;
using alealamia.Application.DTOs.Projects;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers;

/// <summary>
/// The client's side of a project: request it, change it while the admin has not priced it, and follow its status.
/// The owner always comes from the token; a client never sees or changes another client's project.
/// </summary>
[ApiController]
[Route("api/projects")]
[Authorize(Roles = AppRoles.Client)]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projects;
    private readonly IClientProfileService _clientProfiles;
    private readonly IAdminNotifier _adminNotifier;

    public ProjectsController(IProjectService projects, IClientProfileService clientProfiles, IAdminNotifier adminNotifier)
    {
        _projects = projects;
        _clientProfiles = clientProfiles;
        _adminNotifier = adminNotifier;
    }

    [HttpPost]
    public async Task<ActionResult<ProjectDto>> Create([FromBody] CreateProjectDto dto)
    {
        dto.ClientProfileId = await _clientProfiles.GetClientProfileIdAsync(User);

        var created = await _projects.CreateAsync(dto);
        await _adminNotifier.NotifyAdminsAsync("New project request",
            $"A client requested a new project: \"{created.Title}\" (#{created.Id}).", NotificationType.ProjectUpdate);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProjectDto>>> GetMine()
        => Ok(await _projects.GetByClientAsync(await _clientProfiles.GetClientProfileIdAsync(User)));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProjectDetailsDto>> GetById(int id)
    {
        var project = await _projects.GetOwnedProjectAsync(id, await _clientProfiles.GetClientProfileIdAsync(User));
        return project is null ? NotFound() : Ok(project);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProjectDto>> Update(int id, [FromBody] UpdateProjectDto dto)
    {
        if (await OwnedAsync(id) is null)
            return NotFound();

        return Ok(await _projects.UpdateAsync(id, dto));
    }

    [HttpPost("{id:int}/services")]
    public async Task<ActionResult<ProjectServiceDto>> AddService(int id, [FromBody] AddProjectServiceDto dto)
    {
        if (await OwnedAsync(id) is null)
            return NotFound();

        return Ok(await _projects.AddServiceAsync(id, dto));
    }

    [HttpPut("{id:int}/services/{serviceId:int}")]
    public async Task<ActionResult<ProjectServiceDto>> UpdateService(int id, int serviceId, [FromBody] UpdateProjectServiceDto dto)
    {
        if (await OwnedAsync(id) is null)
            return NotFound();

        return Ok(await _projects.UpdateServiceAsync(id, serviceId, dto));
    }

    [HttpDelete("{id:int}/services/{serviceId:int}")]
    public async Task<IActionResult> RemoveService(int id, int serviceId)
    {
        if (await OwnedAsync(id) is null)
            return NotFound();

        await _projects.RemoveServiceAsync(id, serviceId);
        return NoContent();
    }

    private async Task<ProjectDetailsDto?> OwnedAsync(int projectId)
        => await _projects.GetOwnedProjectAsync(projectId, await _clientProfiles.GetClientProfileIdAsync(User));
}

/// <summary>The admin's side: review requests, set the price and move a project through its statuses.</summary>
[ApiController]
[Route("api/admin/projects")]
[Authorize(Roles = AppRoles.Admin)]
public class AdminProjectsController : ControllerBase
{
    private readonly IProjectService _projects;
    private readonly IProjectStatusService _statuses;
    private readonly IUserNotifier _userNotifier;

    public AdminProjectsController(IProjectService projects, IProjectStatusService statuses, IUserNotifier userNotifier)
    {
        _projects = projects;
        _statuses = statuses;
        _userNotifier = userNotifier;
    }

    /// <summary>Projects in one status, or every project when no status is given.</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProjectDto>>> GetAll([FromQuery] ProjectStatus? status)
    {
        if (status is not null)
            return Ok(await _projects.GetByStatusAsync(status.Value));

        var all = new List<ProjectDto>();
        foreach (var value in Enum.GetValues<ProjectStatus>())
            all.AddRange(await _projects.GetByStatusAsync(value));

        return Ok(all.OrderByDescending(p => p.CreatedAt));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProjectDetailsDto>> GetById(int id)
    {
        var project = await _projects.GetDetailsAsync(id);
        return project is null ? NotFound() : Ok(project);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<ProjectDto>> UpdateStatus(int id, [FromBody] UpdateProjectStatusDto dto)
    {
        dto.ChangedByUserId = User.GetUserId();
        var project = await _statuses.UpdateStatusAsync(id, dto);

        await _userNotifier.NotifyClientAsync(project.ClientProfileId,
            project.Status == ProjectStatus.PriceSet ? "Your project has a price" : "Your project was updated",
            DescribeStatus(project),
            NotificationType.ProjectUpdate);

        return Ok(project);
    }

    /// <summary>Records how much the client has paid in total (after the receipt is confirmed on WhatsApp).</summary>
    [HttpPatch("{id:int}/payment")]
    public async Task<ActionResult<ProjectDto>> SetPayment(int id, [FromBody] SetProjectPaymentDto dto)
    {
        var project = await _statuses.SetPaymentAsync(id, dto);

        await _userNotifier.NotifyClientAsync(project.ClientProfileId,
            "Payment update",
            project.PaidAmount >= project.FinalPrice
                ? $"We received the full payment for \"{project.Title}\". Thank you!"
                : $"We recorded {project.PaidAmount:0.##} of {project.FinalPrice:0.##} {project.Currency} for \"{project.Title}\".",
            NotificationType.ProjectUpdate);

        return Ok(project);
    }

    private static string DescribeStatus(ProjectDto project) => project.Status switch
    {
        ProjectStatus.UnderReview => $"\"{project.Title}\" is now under review by our team.",
        ProjectStatus.PriceSet => project.FinalPrice is null
            ? $"A price was set for \"{project.Title}\". Open the project to review it."
            : $"A price of {project.FinalPrice:0.##} was set for \"{project.Title}\". Open the project to review it.",
        ProjectStatus.InProgress => $"Work on \"{project.Title}\" has started.",
        ProjectStatus.Completed => $"\"{project.Title}\" is completed.",
        ProjectStatus.Cancelled => $"\"{project.Title}\" was cancelled.",
        _ => $"The status of \"{project.Title}\" changed."
    };

    [HttpGet("{id:int}/status-history")]
    public async Task<ActionResult<IEnumerable<ProjectStatusHistoryDto>>> GetHistory(int id)
        => Ok(await _statuses.GetHistoryAsync(id));
}
