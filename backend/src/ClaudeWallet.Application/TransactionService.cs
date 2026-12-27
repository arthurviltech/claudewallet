using ClaudeWallet.Domain;

namespace ClaudeWallet.Application;

public class TransactionService(ITransactionRepository transactions, IAccountRepository accounts,
    ICategoryRepository categories, ISubcategoryRepository subcategories)
{
    public async Task<IReadOnlyList<TransactionResponse>> ListAsync(int? year, int? month, CancellationToken ct = default)
    {
        var period = Period.Parse(year, month);
        var items = period is null
            ? await transactions.ListAsync(ct)
            : await transactions.ListBetweenAsync(period.From, period.To, ct);
        return items.OrderByDescending(t => t.Date).Select(Map).ToList();
    }

    public async Task<TransactionResponse> GetAsync(Guid id, CancellationToken ct = default) => Map(await FindAsync(id, ct));

    public async Task<TransactionResponse> CreateAsync(TransactionRequest r, CancellationToken ct = default)
    {
        var (account, category, subcategory) = await ReferencesAsync(r, ct);
        var item = Transaction.Create(r.Description, r.Amount!.Value, r.Type!.Value, r.Date!.Value, account, category, subcategory);
        transactions.Add(item);
        await transactions.SaveChangesAsync(ct);
        return Map(item);
    }

    public async Task<TransactionResponse> UpdateAsync(Guid id, TransactionRequest r, CancellationToken ct = default)
    {
        var item = await FindAsync(id, ct);
        var (account, category, subcategory) = await ReferencesAsync(r, ct);
        item.Update(r.Description, r.Amount!.Value, r.Type!.Value, r.Date!.Value, account, category, subcategory);
        await transactions.SaveChangesAsync(ct);
        return Map(item);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        transactions.Remove(await FindAsync(id, ct));
        await transactions.SaveChangesAsync(ct);
    }

    private async Task<(Account, Category, Subcategory?)> ReferencesAsync(TransactionRequest r, CancellationToken ct)
    {
        var account = await accounts.GetAsync(r.AccountId!.Value, ct)
            ?? throw new NotFoundException("la cuenta", r.AccountId.Value);
        var category = await categories.GetAsync(r.CategoryId!.Value, ct)
            ?? throw new NotFoundException("la categoría", r.CategoryId.Value);
        Subcategory? subcategory = null;
        if (r.SubcategoryId is Guid subcategoryId)
        {
            subcategory = await subcategories.GetAsync(subcategoryId, ct)
                ?? throw new NotFoundException("la subcategoría", subcategoryId);
        }
        return (account, category, subcategory);
    }

    private async Task<Transaction> FindAsync(Guid id, CancellationToken ct) =>
        await transactions.GetAsync(id, ct) ?? throw new NotFoundException("la transacción", id);

    private static TransactionResponse Map(Transaction t) =>
        new(t.Id, t.Description, t.Amount.Amount, t.Type, t.Date, t.AccountId, t.CategoryId, t.SubcategoryId);
}
