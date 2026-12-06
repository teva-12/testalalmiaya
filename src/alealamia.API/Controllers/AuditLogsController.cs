using alealamia.Application.DTOs;
using alealamia.Application.DTOs.Common;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers;

/// <summary>Read-only history of who changed what. Admin only.</summary>
[ApiController]
[Route("api/admin/audit-logs")]
[Authorize(Roles = AppRoles.Admin)]
public class AuditLogsController : ControllerBase
{
    private readonly IAuditLogService _audit;

    public AuditLogsController(IAuditLogService audit)
    {
        _audit = audit;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResultDto<AuditLogDto>>> Get([FromQuery] AuditLogFilterDto filter)
        => Ok(await _audit.GetPageAsync(filter));
}
