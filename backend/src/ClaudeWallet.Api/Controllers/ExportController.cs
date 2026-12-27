using ClaudeWallet.Application;
using Microsoft.AspNetCore.Mvc;

namespace ClaudeWallet.Api.Controllers;

[ApiController]
[Route("api/export")]
public class ExportController(ExportService service) : ControllerBase
{
    [HttpGet("zip")]
    public async Task<IActionResult> Zip(CancellationToken ct)
    {
        var archive = await service.BuildAsync(ct: ct);
        return File(archive.ToZip(), "application/zip", archive.FileName);
    }
}
