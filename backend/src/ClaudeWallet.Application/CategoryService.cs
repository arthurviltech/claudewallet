using ClaudeWallet.Domain;

namespace ClaudeWallet.Application;

public class CategoryService(ICategoryRepository categories, ITransactionRepository transactions, ISubcategoryRepository subcategories)
{
    public async Task<IReadOnlyList<CategoryResponse>> ListAsync(CancellationToken ct = default) =>
        (await categories.ListAsync(ct)).Select(Map).ToList();

    public async Task<CategoryResponse> GetAsync(Guid id, CancellationToken ct = default) => Map(await FindAsync(id, ct));

    public async Task<CategoryResponse> CreateAsync(CategoryRequest r, CancellationToken ct = default)
    {
        var category = Category.Create(r.Name, r.Type!.Value, r.Icon, r.Color);
        categories.Add(category);
        await categories.SaveChangesAsync(ct);
        return Map(category);
    }

    public async Task<CategoryResponse> UpdateAsync(Guid id, CategoryRequest r, CancellationToken ct = default)
    {
        var category = await FindAsync(id, ct);
        if (category.Type != r.Type!.Value && await transactions.AnyForCategoryAsync(id, ct))
            throw new DomainException("No puedes cambiar el tipo de una categoría con transacciones.");
        if (category.Type != r.Type!.Value && await subcategories.AnyForCategoryAsync(id, ct))
            throw new DomainException("No puedes cambiar el tipo de una categoría con subcategorías.");
        category.Update(r.Name, r.Type.Value, r.Icon, r.Color);
        await categories.SaveChangesAsync(ct);
        return Map(category);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var category = await FindAsync(id, ct);
        if (await transactions.AnyForCategoryAsync(id, ct))
            throw new DomainException("No puedes eliminar una categoría con transacciones.");
        if (await subcategories.AnyForCategoryAsync(id, ct))
            throw new DomainException("No puedes eliminar una categoría con subcategorías.");
        categories.Remove(category);
        await categories.SaveChangesAsync(ct);
    }

    private async Task<Category> FindAsync(Guid id, CancellationToken ct) =>
        await categories.GetAsync(id, ct) ?? throw new NotFoundException("la categoría", id);

    private static CategoryResponse Map(Category c) => new(c.Id, c.Name, c.Type, c.Icon, c.Color);
}
