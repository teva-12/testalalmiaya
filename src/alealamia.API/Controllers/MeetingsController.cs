using alealamia.API.Helpers.Extensions;
using alealamia.Application.DTOs.Meetings;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers;

/// <summary>A client proposes a meeting time for one of their projects and follows the admin's answer.</summary>
[ApiController]
[Route("api/meetings")]
[Authorize(Roles = AppRoles.Client)]
public class MeetingsController : ControllerBase
{
    private readonly IMeetingService _meetings;
    private readonly IProjectService _projects;
    private readonly IClientProfileService _clientProfiles;
    private readonly IAdminNotifier _adminNotifier;

    public MeetingsController(IMeetingService meetings, IProjectService projects, IClientProfileService clientProfiles, IAdminNotifier adminNotifier)
    {
        _meetings = meetings;
        _projects = projects;
        _clientProfiles = clientProfiles;
        _adminNotifier = adminNotifier;
    }

    [HttpPost]
    public async Task<ActionResult<MeetingDto>> Create([FromBody] CreateMeetingDto dto)
    {
        var clientProfileId = await _clientProfiles.GetClientProfileIdAsync(User);

        if (await _projects.GetOwnedProjectAsync(dto.ProjectId, clientProfileId) is null)
            return NotFound();

        dto.ClientProfileId = clientProfileId;

        var created = await _meetings.CreateAsync(dto);
        await _adminNotifier.NotifyAdminsAsync("New meeting request",
            $"A client asked for a meeting on project #{dto.ProjectId}.", NotificationType.ProjectUpdate);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MeetingDto>>> GetMine()
        => Ok(await _meetings.GetByClientAsync(await _clientProfiles.GetClientProfileIdAsync(User)));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MeetingDto>> GetById(int id)
    {
        var meeting = await _meetings.GetByIdAsync(id);
        var clientProfileId = await _clientProfiles.GetClientProfileIdAsync(User);

        return meeting is null || meeting.ClientProfileId != clientProfileId ? NotFound() : Ok(meeting);
    }
}

public class ReviewMeetingRequest
{
    public MeetingStatus Status { get; set; }
    public string? AdminNotes { get; set; }
    public string? MeetingUrl { get; set; }
}

/// <summary>The admin accepts or rejects a proposed meeting.</summary>
[ApiController]
[Route("api/admin/meetings")]
[Authorize(Roles = AppRoles.Admin)]
public class AdminMeetingsController : ControllerBase
{
    private readonly IMeetingService _meetings;
    private readonly IUserNotifier _userNotifier;

    public AdminMeetingsController(IMeetingService meetings, IUserNotifier userNotifier)
    {
        _meetings = meetings;
        _userNotifier = userNotifier;
    }

    /// <summary>Meetings waiting for an answer, or the meetings in the given status.</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<MeetingDto>>> GetByStatus([FromQuery] MeetingStatus status = MeetingStatus.Pending)
        => Ok(await _meetings.GetByStatusAsync(status));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MeetingDto>> GetById(int id)
    {
        var meeting = await _meetings.GetByIdAsync(id);
        return meeting is null ? NotFound() : Ok(meeting);
    }

    [HttpGet("project/{projectId:int}")]
    public async Task<ActionResult<IEnumerable<MeetingDto>>> GetByProject(int projectId)
        => Ok(await _meetings.GetByProjectAsync(projectId));

    [HttpPatch("{id:int}/review")]
    public async Task<ActionResult<MeetingDto>> Review(int id, [FromBody] ReviewMeetingRequest request)
    {
        var meeting = await _meetings.ReviewAsync(new ReviewMeetingDto
        {
            MeetingId = id,
            Status = request.Status,
            AdminNotes = request.AdminNotes,
            MeetingUrl = request.MeetingUrl,
            ReviewedByUserId = User.GetUserId()
        });

        await _userNotifier.NotifyClientAsync(meeting.ClientProfileId,
            meeting.Status == MeetingStatus.Accepted ? "Your meeting was accepted" : "Your meeting request was declined",
            meeting.Status == MeetingStatus.Accepted
                ? $"The meeting on {meeting.ProposedAt:yyyy-MM-dd HH:mm} UTC is confirmed." + (meeting.MeetingUrl is null ? "" : " Join link: " + meeting.MeetingUrl)
                : "Please propose another time from the Meetings page.",
            NotificationType.ProjectUpdate);

        return Ok(meeting);
    }
}
