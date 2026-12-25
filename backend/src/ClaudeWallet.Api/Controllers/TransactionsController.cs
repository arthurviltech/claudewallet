using ClaudeWallet.Application;
using Microsoft.AspNetCore.Mvc;

namespace ClaudeWallet.Api.Controllers;

[ApiController]
[Route("api/transactions")]
public class TransactionsController(TransactionService service) : ControllerBase
{
    [HttpGet]
    public Task<IReadOnlyList<TransactionResponse>> List([FromQuery] int? year, [FromQuery] int? month, CancellationToken ct) =>
        service.ListAsync(year, month, ct);

    [HttpGet("{id:guid}")]
    public Task<TransactionResponse> Get(Guid id, CancellationToken ct) => service.GetAsync(id, ct);

    [HttpPost]
    public async Task<ActionResult<TransactionResponse>> Create(TransactionRequest request, CancellationToken ct)
    {
        var created = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public Task<TransactionResponse> Update(Guid id, TransactionRequest request, CancellationToken ct) => service.UpdateAsync(id, request, ct);

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }
}
