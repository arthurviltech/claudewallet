using ClaudeWallet.Domain;

namespace ClaudeWallet.Application;

public class SubcategoryService(ISubcategoryRepository subcategories, ICategoryRepository categories, ITransactionRepository transactions)
{
    public async Task<IReadOnlyList<SubcategoryResponse>> ListAsync(Guid? categoryId, CancellationToken ct = default)
    {
        var items = categoryId is null
            ? await subcategories.ListAsync(ct)
            : await subcategories.ListByCategoryAsync(categoryId.Value, ct);
        var parents = (await categories.ListAsync(ct)).ToDictionary(c => c.Id);
        return items.OrderBy(s => s.Name).Select(s => Map(s, parents.GetValueOrDefault(s.CategoryId))).ToList();
    }

    public async Task<SubcategoryResponse> GetAsync(Guid id, CancellationToken ct = default)
    {
        var subcategory = await FindAsync(id, ct);
        return Map(subcategory, await FindCategoryAsync(subcategory.CategoryId, ct));
    }

    public async Task<SubcategoryResponse> CreateAsync(SubcategoryRequest r, CancellationToken ct = default)
    {
        var category = await FindCategoryAsync(r.CategoryId!.Value, ct);
        var subcategory = Subcategory.Create(r.Name, category, r.Icon, r.Color);
        subcategories.Add(subcategory);
        await subcategories.SaveChangesAsync(ct);
        return Map(subcategory, category);
    }

    public async Task<SubcategoryResponse> UpdateAsync(Guid id, SubcategoryRequest r, CancellationToken ct = default)
    {
        var subcategory = await FindAsync(id, ct);
        var category = await FindCategoryAsync(r.CategoryId!.Value, ct);
        if (subcategory.CategoryId != category.Id && await transactions.AnyForSubcategoryAsync(id, ct))
            throw new DomainException("No puedes mover una subcategoría con transacciones a otra categoría.");
        subcategory.Update(r.Name, category, r.Icon, r.Color);
        await subcategories.SaveChangesAsync(ct);
        return Map(subcategory, category);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var subcategory = await FindAsync(id, ct);
        if (await transactions.AnyForSubcategoryAsync(id, ct))
            throw new DomainException("No puedes eliminar una subcategoría con transacciones.");
        subcategories.Remove(subcategory);
        await subcategories.SaveChangesAsync(ct);
    }

    private async Task<Subcategory> FindAsync(Guid id, CancellationToken ct) =>
        await subcategories.GetAsync(id, ct) ?? throw new NotFoundException("la subcategoría", id);

    private async Task<Category> FindCategoryAsync(Guid id, CancellationToken ct) =>
        await categories.GetAsync(id, ct) ?? throw new NotFoundException("la categoría", id);

    private static SubcategoryResponse Map(Subcategory s, Category? parent)
    {
        if (parent is null) throw new NotFoundException("la categoría", s.CategoryId);
        return new(s.Id, s.Name, s.CategoryId, s.Icon, s.Color, s.EffectiveIcon(parent), s.EffectiveColor(parent));
    }
}
