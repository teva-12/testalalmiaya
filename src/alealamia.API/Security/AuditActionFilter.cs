using System.Security.Claims;
using alealamia.Application.DTOs;
using alealamia.Application.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.AspNetCore.Mvc.Filters;

namespace alealamia.API.Security;

/// <summary>
/// Records every successful state-changing request from a signed-in person (who, what, when, from where).
/// Reads are not logged, request bodies are never stored, and sign-in or notification traffic is skipped as noise.
/// </summary>
public sealed class AuditActionFilter : IAsyncActionFilter
{
    private static readonly HashSet<string> Skipped = new(StringComparer.OrdinalIgnoreCase) { "Auth", "Notifications", "AuditLogs" };

    private readonly IAuditLogService _audit;

    public AuditActionFilter(IAuditLogService audit)
    {
        _audit = audit;
    }

    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var executed = await next();

        try
        {
            var http = context.HttpContext;
            var method = http.Request.Method;

            if (HttpMethods.IsGet(method) || HttpMethods.IsHead(method) || HttpMethods.IsOptions(method))
                return;
            if (http.User.Identity?.IsAuthenticated != true)
                return;
            if (executed.Exception is not null && !executed.ExceptionHandled)
                return;

            var controller = context.RouteData.Values["controller"]?.ToString() ?? string.Empty;
            if (Skipped.Contains(controller))
                return;

            var status = executed.Result is IStatusCodeActionResult result
                ? result.StatusCode ?? StatusCodes.Status200OK
                : http.Response.StatusCode;
            if (status >= 400)
                return;

            var action = context.RouteData.Values["action"]?.ToString() ?? string.Empty;

            await _audit.RecordAsync(new AuditEntry(
                http.User.FindFirstValue(ClaimTypes.NameIdentifier),
                http.User.FindFirstValue(ClaimTypes.Role),
                method,
                $"{controller}.{action}",
                http.Request.Path.Value ?? string.Empty,
                status,
                http.Connection.RemoteIpAddress?.ToString()));
        }
        catch
        {
            // Auditing must never turn a successful request into a failure.
        }
    }
}
