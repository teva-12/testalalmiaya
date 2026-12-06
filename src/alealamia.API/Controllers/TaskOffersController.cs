using alealamia.API.Helpers.Extensions;
using alealamia.Application.DTOs.Common;
using alealamia.Application.DTOs.TaskAssignments;
using alealamia.Application.DTOs.TaskOffers;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers;

[ApiController]
[Route("api/task-offers")]
public class TaskOffersController : ControllerBase
{
    private readonly ITaskOfferService _offerService;
    private readonly ITaskEligibilityService _eligibilityService;
    private readonly IFreelancerProfileService _freelancerProfileService;
    private readonly IAdminNotifier _adminNotifier;
    private readonly IUserNotifier _userNotifier;

    public TaskOffersController(
        ITaskOfferService offerService,
        ITaskEligibilityService eligibilityService,
        IFreelancerProfileService freelancerProfileService,
        IAdminNotifier adminNotifier,
        IUserNotifier userNotifier)
    {
        _userNotifier = userNotifier;
        _offerService = offerService;
        _eligibilityService = eligibilityService;
        _freelancerProfileService = freelancerProfileService;
        _adminNotifier = adminNotifier;
    }

    /// <summary>All offers, with filters. Admin only.</summary>
    [HttpGet]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<ActionResult<PagedResultDto<TaskOfferDetailsDto>>> Search([FromQuery] TaskOfferFilterDto filter)
        => Ok(await _offerService.SearchAsync(filter));

    /// <summary>The calling freelancer's own offers. The freelancer filter is always forced to the caller.</summary>
    [HttpGet("my-offers")]
    [Authorize(Roles = AppRoles.Freelancer)]
    public async Task<ActionResult<PagedResultDto<TaskOfferDetailsDto>>> GetMyOffers([FromQuery] TaskOfferFilterDto filter)
    {
        filter.FreelancerProfileId = await _freelancerProfileService.GetProfileIdAsync(User);
        return Ok(await _offerService.SearchAsync(filter));
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Freelancer}")]
    public async Task<ActionResult<TaskOfferDetailsDto>> GetById(int id)
    {
        var offer = await _offerService.GetDetailsAsync(id);
        if (offer is null)
            return NotFound();

        if (User.IsInRole(AppRoles.Freelancer)
            && offer.FreelancerProfileId != await _freelancerProfileService.GetProfileIdAsync(User))
            return NotFound();

        return Ok(offer);
    }

    [HttpPost("{id:int}/respond")]
    [Authorize(Roles = AppRoles.Freelancer)]
    public async Task<ActionResult<TaskOfferResponseDto>> Respond(int id, [FromBody] RespondToTaskOfferDto dto)
    {
        dto.FreelancerProfileId = await _freelancerProfileService.GetProfileIdAsync(User);
        var response = await _offerService.RespondAsync(id, dto);
        await _adminNotifier.NotifyAdminsAsync(
            dto.Accept ? "Task offer accepted" : "Task offer declined",
            $"A freelancer {(dto.Accept ? "accepted" : "declined")} the offer for task #{response.Offer.TaskId}.",
            NotificationType.TaskUpdate);
        return Ok(response);
    }

    [HttpGet("my-limit")]
    [Authorize(Roles = AppRoles.Freelancer)]
    public async Task<ActionResult<FreelancerTaskLimitDto>> GetMyLimit()
    {
        var profileId = await _freelancerProfileService.GetProfileIdAsync(User);
        return Ok(await _eligibilityService.GetMonthlyLimitAsync(profileId));
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<ActionResult<TaskOfferDto>> Create([FromBody] CreateTaskOfferDto dto)
    {
        var created = await _offerService.CreateAsync(dto);
        await NotifyOfferAsync(created.FreelancerProfileId);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Sends offers to every eligible freelancer for a published task.</summary>
    [HttpPost("tasks/{taskId:int}/send")]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<ActionResult<IEnumerable<TaskOfferDto>>> SendOffers(int taskId)
    {
        var offers = (await _offerService.SendOffersAsync(taskId)).ToList();

        foreach (var offer in offers)
            await NotifyOfferAsync(offer.FreelancerProfileId);

        return Ok(offers);
    }

    private System.Threading.Tasks.Task NotifyOfferAsync(int freelancerProfileId) =>
        _userNotifier.NotifyFreelancerAsync(freelancerProfileId,
            "New task offer",
            "You have a new task offer. Open Offers to accept or decline it.",
            NotificationType.TaskUpdate);
}
