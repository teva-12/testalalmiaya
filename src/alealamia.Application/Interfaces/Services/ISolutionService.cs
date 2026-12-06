using alealamia.Application.DTOs.Solutions;

namespace alealamia.Application.Interfaces.Services
{
    public interface ISolutionService
    {
        /// <summary>Active solutions in display order (what visitors see).</summary>
        Task<IEnumerable<SolutionDto>> GetActiveAsync();
        Task<SolutionDto?> GetActiveBySlugAsync(string slug);

        Task<IEnumerable<SolutionDto>> GetAllAsync();
        Task<SolutionDto?> GetByIdAsync(int id);
        Task<SolutionDto> CreateAsync(SaveSolutionDto dto);
        Task<SolutionDto> UpdateAsync(int id, SaveSolutionDto dto);
        Task DeactivateAsync(int id);
    }
}
