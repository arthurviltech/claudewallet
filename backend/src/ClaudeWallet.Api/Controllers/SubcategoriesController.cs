using ClaudeWallet.Application;
using Microsoft.AspNetCore.Mvc;

namespace ClaudeWallet.Api.Controllers;

[ApiController]
[Route("api/subcategories")]
public class SubcategoriesController(SubcategoryService service) : ControllerBase
{
    [HttpGet]
    public Task<IReadOnlyList<SubcategoryResponse>> List([FromQuery] Guid? categoryId, CancellationToken ct) =>
        service.ListAsync(categoryId, ct);

    [HttpGet("{id:guid}")]
    public Task<SubcategoryResponse> Get(Guid id, CancellationToken ct) => service.GetAsync(id, ct);

    [HttpPost]
    public async Task<ActionResult<SubcategoryResponse>> Create(SubcategoryRequest request, CancellationToken ct)
    {
        var created = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public Task<SubcategoryResponse> Update(Guid id, SubcategoryRequest request, CancellationToken ct) =>
        service.UpdateAsync(id, request, ct);

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }
}
