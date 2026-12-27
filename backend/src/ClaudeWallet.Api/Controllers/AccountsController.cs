using ClaudeWallet.Application;
using Microsoft.AspNetCore.Mvc;

namespace ClaudeWallet.Api.Controllers;

[ApiController]
[Route("api/accounts")]
public class AccountsController(AccountService service) : ControllerBase
{
    [HttpGet]
    public Task<IReadOnlyList<AccountResponse>> List(CancellationToken ct) => service.ListAsync(ct);

    [HttpGet("{id:guid}")]
    public Task<AccountResponse> Get(Guid id, CancellationToken ct) => service.GetAsync(id, ct);

    [HttpPost]
    public async Task<ActionResult<AccountResponse>> Create(AccountRequest request, CancellationToken ct)
    {
        var created = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public Task<AccountResponse> Update(Guid id, AccountRequest request, CancellationToken ct) => service.UpdateAsync(id, request, ct);

    [HttpPatch("{id:guid}/default")]
    public Task<AccountResponse> SetDefault(Guid id, CancellationToken ct) => service.SetDefaultAsync(id, ct);

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }
}
