using alealamia.API.Helpers.Extensions;
using alealamia.Application.DTOs.Support;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers;

/// <summary>
/// The support desk for clients and freelancers. The owner and the sender always come from the token;
/// a ticket that belongs to someone else answers 404, except to an admin.
/// </summary>
[ApiController]
[Route("api/support/tickets")]
[Authorize]
public class SupportTicketsController : ControllerBase
{
    private readonly ISupportDeskService _desk;
    private readonly IFileService _files;
    private readonly INotificationService _notifications;
    private readonly IAdminNotifier _adminNotifier;

    public SupportTicketsController(ISupportDeskService desk, IFileService files, INotificationService notifications, IAdminNotifier adminNotifier)
    {
        _desk = desk;
        _files = files;
        _notifications = notifications;
        _adminNotifier = adminNotifier;
    }

    private bool IsAdmin => User.IsInRole(AppRoles.Admin);

    [HttpPost]
    [Authorize(Roles = $"{AppRoles.Client},{AppRoles.Freelancer}")]
    public async Task<ActionResult<SupportTicketDto>> Open([FromBody] OpenSupportTicketRequest request)
    {
        var ticket = await _desk.OpenAsync(User.GetUserId(), request);
        await _adminNotifier.NotifyAdminsAsync("New support ticket",
            $"{(User.IsInRole(AppRoles.Freelancer) ? "A freelancer" : "A client")} opened a ticket: \"{ticket.Subject}\".", NotificationType.SupportReply);
        return CreatedAtAction(nameof(GetById), new { id = ticket.Id }, ticket);
    }

    [HttpGet]
    [Authorize(Roles = $"{AppRoles.Client},{AppRoles.Freelancer}")]
    public async Task<ActionResult<IEnumerable<SupportTicketDto>>> GetMine()
        => Ok(await _desk.GetMineAsync(User.GetUserId()));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<SupportTicketDetailsDto>> GetById(int id)
    {
        var ticket = await _desk.GetAsync(id, User.GetUserId(), IsAdmin);
        return ticket is null ? NotFound() : Ok(ticket);
    }

    [HttpPost("{id:int}/messages")]
    public async Task<ActionResult<SupportMessageDto>> Reply(int id, [FromBody] SupportReplyRequest request)
    {
        var message = await _desk.ReplyAsync(id, User.GetUserId(), IsAdmin, request);

        // The team answered: tell the ticket owner (best effort, never fails the reply).
        if (IsAdmin)
        {
            try
            {
                var ticket = await _desk.GetAsync(id, User.GetUserId(), true);
                if (ticket is not null && ticket.CreatedByUserId != User.GetUserId())
                    await _notifications.NotifyAsync(ticket.CreatedByUserId, "New reply on your support ticket",
                        $"Support replied to \"{ticket.Subject}\".", NotificationType.SupportReply);
            }
            catch { /* notification is secondary */ }
        }
        else
        {
            await _adminNotifier.NotifyAdminsAsync("New message on a support ticket",
                $"The user replied on support ticket #{id}.", NotificationType.SupportReply);
        }

        return CreatedAtAction(nameof(GetById), new { id }, message);
    }

    [HttpPost("{id:int}/close")]
    public async Task<ActionResult<SupportTicketDto>> Close(int id)
        => Ok(await _desk.CloseAsync(id, User.GetUserId(), IsAdmin));

    [HttpGet("{id:int}/files/{fileId:int}/download")]
    public async Task<IActionResult> DownloadFile(int id, int fileId)
    {
        var ticket = await _desk.GetAsync(id, User.GetUserId(), IsAdmin);
        if (ticket is null || !ticket.Messages.Any(m => m.Files.Any(f => f.FileId == fileId)))
            return NotFound();

        var content = await _files.OpenAsync(fileId);
        return content is null ? NotFound() : File(content.Content, content.ContentType, content.FileName);
    }
}

[ApiController]
[Route("api/admin/support/tickets")]
[Authorize(Roles = AppRoles.Admin)]
public class AdminSupportController : ControllerBase
{
    private readonly ISupportDeskService _desk;

    public AdminSupportController(ISupportDeskService desk)
    {
        _desk = desk;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SupportTicketDto>>> GetAll([FromQuery] SupportTicketStatus? status)
        => Ok(await _desk.GetAllAsync(status));

    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<SupportTicketDto>> UpdateStatus(int id, [FromBody] UpdateSupportTicketStatusDto dto)
        => Ok(await _desk.UpdateStatusAsync(id, dto));
}
