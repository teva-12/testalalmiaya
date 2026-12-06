using alealamia.Application.DTOs.Solutions;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers;

/// <summary>The solutions catalogue shown to everybody, signed in or not. Only active solutions are listed.</summary>
[ApiController]
[Route("api/solutions")]
[AllowAnonymous]
public class SolutionsController : ControllerBase
{
    private readonly ISolutionService _solutions;

    public SolutionsController(ISolutionService solutions)
    {
        _solutions = solutions;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SolutionDto>>> GetActive()
        => Ok(await _solutions.GetActiveAsync());

    [HttpGet("{slug}")]
    public async Task<ActionResult<SolutionDto>> GetBySlug(string slug)
    {
        var solution = await _solutions.GetActiveBySlugAsync(slug);
        return solution is null ? NotFound() : Ok(solution);
    }
}

[ApiController]
[Route("api/admin/solutions")]
[Authorize(Roles = AppRoles.Admin)]
public class AdminSolutionsController : ControllerBase
{
    private readonly ISolutionService _solutions;

    public AdminSolutionsController(ISolutionService solutions)
    {
        _solutions = solutions;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SolutionDto>>> GetAll()
        => Ok(await _solutions.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<SolutionDto>> GetById(int id)
    {
        var solution = await _solutions.GetByIdAsync(id);
        return solution is null ? NotFound() : Ok(solution);
    }

    [HttpPost]
    public async Task<ActionResult<SolutionDto>> Create([FromBody] SaveSolutionDto dto)
    {
        var created = await _solutions.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<SolutionDto>> Update(int id, [FromBody] SaveSolutionDto dto)
        => Ok(await _solutions.UpdateAsync(id, dto));

    /// <summary>Solutions are switched off, never deleted, so links and history stay valid.</summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Deactivate(int id)
    {
        await _solutions.DeactivateAsync(id);
        return NoContent();
    }
}
