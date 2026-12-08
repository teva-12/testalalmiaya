using alealamia.API.Background;
using alealamia.API.Health;
using alealamia.API.Middleware;
using alealamia.API.Security;
using alealamia.Application;
using alealamia.Infrastructure;
using alealamia.Infrastructure.Identity.Entities;
using alealamia.Infrastructure.Seeders;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.OpenApi;

namespace alealamia.API
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.
            builder.Services.AddControllers(options => options.Filters.Add<AuditActionFilter>()).ConfigureApiBehaviorOptions(options =>
            {
                // Every 400 carries a readable Detail (the field messages) next to the per-field errors.
                options.InvalidModelStateResponseFactory = context =>
                {
                    var messages = context.ModelState.Values
                        .SelectMany(entry => entry.Errors)
                        .Select(error => error.ErrorMessage)
                        .Where(message => !string.IsNullOrWhiteSpace(message))
                        .Distinct()
                        .Take(3);

                    var detail = string.Join(" ", messages);
                    var problem = new Microsoft.AspNetCore.Mvc.ValidationProblemDetails(context.ModelState)
                    {
                        Status = StatusCodes.Status400BadRequest,
                        Title = "Invalid request",
                        Detail = string.IsNullOrWhiteSpace(detail) ? "One or more fields are invalid." : detail
                    };

                    return new Microsoft.AspNetCore.Mvc.BadRequestObjectResult(problem)
                    {
                        ContentTypes = { "application/problem+json" }
                    };
                };
            });
            // Without persisted keys the host regenerates them on every restart, which would invalidate password reset links.
            var keysPath = builder.Configuration["DataProtection:KeysPath"];
            if (string.IsNullOrWhiteSpace(keysPath) && !builder.Environment.IsDevelopment())
                keysPath = Path.Combine(builder.Environment.ContentRootPath, "App_Data", "keys");
            if (!string.IsNullOrWhiteSpace(keysPath))
            {
                Directory.CreateDirectory(keysPath);
                builder.Services.AddDataProtection()
                    .SetApplicationName("alealamia")
                    .PersistKeysToFileSystem(new DirectoryInfo(keysPath));
            }
            builder.Services.AddProblemDetails();
            builder.Services.AddExceptionHandler<ApiExceptionHandler>();
            builder.Services.AddApiRateLimiting();
            builder.Services.AddFrontendCors();
            builder.Services.AddOptions<DeadlineMonitorOptions>().BindConfiguration(DeadlineMonitorOptions.SectionName);
            builder.Services.AddHostedService<DeadlineMonitor>();
            builder.Services.AddHsts(options =>
            {
                options.MaxAge = TimeSpan.FromDays(365);
                options.IncludeSubDomains = true;
            });
            builder.Services.AddHealthChecks()
                .AddCheck("self", () => Microsoft.Extensions.Diagnostics.HealthChecks.HealthCheckResult.Healthy(), tags: new[] { "live" })
                .AddCheck<DatabaseHealthCheck>("database", tags: new[] { "ready" });
            builder.Services.AddApplication().AddInfrastructure(builder.Configuration);
            // ---- Swagger services ----
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen(c =>
            {
                c.SwaggerDoc("v1", new OpenApiInfo { Title = "AlAlamia API", Version = "v1" });

                c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                {
                    Name = "Authorization",
                    Type = SecuritySchemeType.Http,
                    Scheme = "Bearer",
                    BearerFormat = "JWT",
                    In = ParameterLocation.Header,
                    Description = ""
                });

                c.AddSecurityRequirement(document => new OpenApiSecurityRequirement
                {
                    [new OpenApiSecuritySchemeReference("Bearer", document)] = []
                });
            });
            // ---------------------------
            var app = builder.Build();
            using (var scope = app.Services.CreateScope())
            {
                var services = scope.ServiceProvider;

                var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
                var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
                var configuration = services.GetRequiredService<IConfiguration>();

                await RoleSeeder.SeedAsync(
                    roleManager,
                    userManager,
                    configuration);
            }
            app.UseMiddleware<SecurityHeadersMiddleware>();
            app.UseExceptionHandler();
            //catches exceptions thrown in the following middlewares so it must come early
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            if (!app.Environment.IsDevelopment())
            {
                app.UseHsts();
            }

            app.UseHttpsRedirection();
            app.UseRouting();
            app.UseCors(CorsExtensions.FrontendPolicy);
            app.UseRateLimiter();
            app.UseAuthentication();
            app.UseAuthorization();


            app.MapControllers();

            // Liveness: the process is up. Readiness: the database answers. Both are anonymous and return a bare status.
            app.MapHealthChecks("/health/live", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
            {
                Predicate = check => check.Tags.Contains("live")
            });
            app.MapHealthChecks("/health/ready", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
            {
                Predicate = check => check.Tags.Contains("ready")
            });


            app.Run();
        }
    }
}