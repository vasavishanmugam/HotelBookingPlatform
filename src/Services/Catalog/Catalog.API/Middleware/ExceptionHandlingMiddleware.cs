using System.Net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Catalog.API.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception. TraceId: {TraceId}", context.TraceIdentifier);
            
            var (statusCode, title) = ex switch
            {
                ArgumentException => (HttpStatusCode.BadRequest, "Invalid Request"),
                KeyNotFoundException => (HttpStatusCode.NotFound, "Resource Not Found"),
                InvalidOperationException => (HttpStatusCode.Conflict, "Operation conflict"),
                DbUpdateConcurrencyException => (HttpStatusCode.Conflict, "Concurrency Conflict"),
                _ => (HttpStatusCode.InternalServerError, "Internal Server Error")
            };

            var problem = new ProblemDetails
            {
                Status = (int)statusCode,
                Title = title,
                Detail = ex.Message,
                Instance = context.Request.Path
            };

            problem.Extensions["traceId"] = context.TraceIdentifier;

            context.Response.StatusCode = (int)statusCode;
            context.Response.ContentType = "application/problem+json";
            await context.Response.WriteAsJsonAsync(problem);
        }
    }
}