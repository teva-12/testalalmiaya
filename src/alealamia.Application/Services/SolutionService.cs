using alealamia.Application.DTOs.Solutions;
using alealamia.Application.Interfaces.Repositories;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Entities;
using Task = System.Threading.Tasks.Task;

namespace alealamia.Application.Services
{
    public class SolutionService : ISolutionService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IServiceRepository _services;

        public SolutionService(IUnitOfWork unitOfWork, IServiceRepository services)
        {
            _unitOfWork = unitOfWork;
            _services = services;
        }

        private IGenericRepository<Solution> Solutions => _unitOfWork.Repository<Solution>();

        public async Task<IEnumerable<SolutionDto>> GetActiveAsync()
        {
            var items = await Solutions.FindByConditionAsync(s => s.IsActive);
            return Order(items).Select(MapToDto).ToList();
        }

        public async Task<SolutionDto?> GetActiveBySlugAsync(string slug)
        {
            var key = (slug ?? string.Empty).Trim().ToLowerInvariant();
            var found = (await Solutions.FindByConditionAsync(s => s.Slug == key && s.IsActive)).FirstOrDefault();
            return found is null ? null : MapToDto(found);
        }

        public async Task<IEnumerable<SolutionDto>> GetAllAsync()
            => Order(await Solutions.GetAllAsync()).Select(MapToDto).ToList();

        public async Task<SolutionDto?> GetByIdAsync(int id)
        {
            var solution = await Solutions.GetByIdAsync(id);
            return solution is null ? null : MapToDto(solution);
        }

        public async Task<SolutionDto> CreateAsync(SaveSolutionDto dto)
        {
            var slug = Normalize(dto, out var features, out var demoUrl, out var category, out var featuresAr);
            await EnsureSlugIsFreeAsync(slug, exceptId: null);
            await EnsureServiceExistsAsync(dto.ServiceId);

            var solution = new Solution
            {
                Slug = slug,
                Name = dto.Name.Trim(),
                Tagline = dto.Tagline.Trim(),
                Description = dto.Description.Trim(),
                Features = string.Join("\n", features),
                NameAr = (dto.NameAr ?? string.Empty).Trim(),
                TaglineAr = (dto.TaglineAr ?? string.Empty).Trim(),
                DescriptionAr = (dto.DescriptionAr ?? string.Empty).Trim(),
                FeaturesAr = string.Join("\n", featuresAr),
                DemoUrl = demoUrl,
                Price = dto.Price,
                CustomizationPrice = dto.CustomizationPrice,
                MonthlyFee = dto.MonthlyFee,
                Category = category,
                ServiceId = dto.ServiceId,
                SortOrder = dto.SortOrder,
                IsActive = dto.IsActive,
                CreatedAt = DateTime.UtcNow
            };

            await Solutions.AddAsync(solution);
            await _unitOfWork.CompleteAsync();

            return MapToDto(solution);
        }

        public async Task<SolutionDto> UpdateAsync(int id, SaveSolutionDto dto)
        {
            var solution = await Solutions.GetByIdAsync(id)
                ?? throw new KeyNotFoundException($"Solution {id} was not found.");

            var slug = Normalize(dto, out var features, out var demoUrl, out var category, out var featuresAr);
            await EnsureSlugIsFreeAsync(slug, exceptId: id);
            await EnsureServiceExistsAsync(dto.ServiceId);

            solution.Slug = slug;
            solution.Name = dto.Name.Trim();
            solution.Tagline = dto.Tagline.Trim();
            solution.Description = dto.Description.Trim();
            solution.Features = string.Join("\n", features);
            solution.NameAr = (dto.NameAr ?? string.Empty).Trim();
            solution.TaglineAr = (dto.TaglineAr ?? string.Empty).Trim();
            solution.DescriptionAr = (dto.DescriptionAr ?? string.Empty).Trim();
            solution.FeaturesAr = string.Join("\n", featuresAr);
            solution.DemoUrl = demoUrl;
            solution.Price = dto.Price;
            solution.CustomizationPrice = dto.CustomizationPrice;
            solution.MonthlyFee = dto.MonthlyFee;
            solution.Category = category;
            solution.ServiceId = dto.ServiceId;
            solution.SortOrder = dto.SortOrder;
            solution.IsActive = dto.IsActive;
            solution.UpdatedAt = DateTime.UtcNow;

            Solutions.Update(solution);
            await _unitOfWork.CompleteAsync();

            return MapToDto(solution);
        }

        public async Task DeactivateAsync(int id)
        {
            var solution = await Solutions.GetByIdAsync(id)
                ?? throw new KeyNotFoundException($"Solution {id} was not found.");

            solution.IsActive = false;
            solution.UpdatedAt = DateTime.UtcNow;

            Solutions.Update(solution);
            await _unitOfWork.CompleteAsync();
        }

        private static string Normalize(SaveSolutionDto dto, out List<string> features, out string? demoUrl, out string category, out List<string> featuresAr)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
                throw new ArgumentException("The solution name is required.");
            if (string.IsNullOrWhiteSpace(dto.Tagline))
                throw new ArgumentException("The tagline is required.");
            if (string.IsNullOrWhiteSpace(dto.Description))
                throw new ArgumentException("The description is required.");

            var slug = (dto.Slug ?? string.Empty).Trim().ToLowerInvariant();
            if (slug.Length == 0)
                throw new ArgumentException("The slug is required.");

            features = (dto.Features ?? new List<string>())
                .Select(f => (f ?? string.Empty).Trim())
                .Where(f => f.Length > 0)
                .ToList();

            if (features.Any(f => f.Length > 200 || f.Contains('\n')))
                throw new ArgumentException("Each feature must be a single line of at most 200 characters.");

            featuresAr = (dto.FeaturesAr ?? new List<string>())
                .Select(f => (f ?? string.Empty).Trim())
                .Where(f => f.Length > 0)
                .ToList();

            if (featuresAr.Any(f => f.Length > 200 || f.Contains('\n')))
                throw new ArgumentException("Each feature must be a single line of at most 200 characters.");

            if (dto.Price < 0 || dto.CustomizationPrice < 0 || dto.MonthlyFee < 0)
                throw new ArgumentException("Prices cannot be negative.");

            category = (dto.Category ?? string.Empty).Trim().ToLowerInvariant();
            if (!SolutionCategories.IsValid(category))
                throw new ArgumentException($"Category must be one of: {string.Join(", ", SolutionCategories.All)}.");

            demoUrl = string.IsNullOrWhiteSpace(dto.DemoUrl) ? null : dto.DemoUrl.Trim();
            if (demoUrl is not null &&
                !(Uri.TryCreate(demoUrl, UriKind.Absolute, out var uri) &&
                  (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps)))
                throw new ArgumentException("The demo link must be an http(s) address.");

            return slug;
        }

        private async Task EnsureSlugIsFreeAsync(string slug, int? exceptId)
        {
            var taken = await Solutions.FindByConditionAsync(s => s.Slug == slug);

            if (taken.Any(s => s.Id != exceptId))
                throw new InvalidOperationException("A solution with the same slug already exists.");
        }

        private async Task EnsureServiceExistsAsync(int? serviceId)
        {
            if (serviceId is null)
                return;

            if (await _services.GetByIdAsync(serviceId.Value) is null)
                throw new ArgumentException($"Service {serviceId} does not exist.");
        }

        private static IEnumerable<Solution> Order(IEnumerable<Solution> items) =>
            items.OrderBy(s => s.SortOrder).ThenBy(s => s.Name);

        private static SolutionDto MapToDto(Solution s) => new()
        {
            Id = s.Id,
            Slug = s.Slug,
            Name = s.Name,
            Tagline = s.Tagline,
            Description = s.Description,
            Features = s.Features.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList(),
            NameAr = s.NameAr,
            TaglineAr = s.TaglineAr,
            DescriptionAr = s.DescriptionAr,
            FeaturesAr = s.FeaturesAr.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList(),
            DemoUrl = s.DemoUrl,
            Price = s.Price,
            CustomizationPrice = s.CustomizationPrice,
            MonthlyFee = s.MonthlyFee,
            Category = s.Category,
            ServiceId = s.ServiceId,
            SortOrder = s.SortOrder,
            IsActive = s.IsActive,
            CreatedAt = s.CreatedAt,
            UpdatedAt = s.UpdatedAt
        };
    }
}
