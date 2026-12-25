using ClaudeWallet.Application;
using Microsoft.AspNetCore.Mvc;

namespace ClaudeWallet.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
public class DashboardController(DashboardService service) : ControllerBase
{
    [HttpGet("summary")]
    public Task<SummaryResponse> Summary([FromQuery] int? year, [FromQuery] int? month, CancellationToken ct) =>
        service.GetSummaryAsync(year, month, ct);
}
