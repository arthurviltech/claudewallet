using ClaudeWallet.Domain;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace ClaudeWallet.Api;

public class GlobalExceptionHandler(IProblemDetailsService problems, ILogger<GlobalExceptionHandler> logger)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken ct)
    {
        var (status, title, detail) = exception switch
        {
            DomainException => (400, "Solicitud inválida", exception.Message),
            NotFoundException => (404, "Recurso no encontrado", exception.Message),
            BadHttpRequestException e => (e.StatusCode, "Solicitud inválida", e.Message),
            _ => (500, "Error interno", "Ocurrió un error inesperado.")
        };
        if (status == 500) logger.LogError(exception, "Error no controlado");
        context.Response.StatusCode = status;
        return await problems.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = context,
            ProblemDetails = new ProblemDetails { Status = status, Title = title, Detail = detail }
        });
    }
}
