using ClaudeWallet.Domain;
using Microsoft.EntityFrameworkCore;

namespace ClaudeWallet.Infrastructure;

public abstract class Repository<T>(ClaudeWalletDbContext db) : IRepository<T> where T : class
{
    protected DbSet<T> Set => db.Set<T>();
    public virtual async Task<IReadOnlyList<T>> ListAsync(CancellationToken ct = default) => await Set.ToListAsync(ct);
    public async Task<T?> GetAsync(Guid id, CancellationToken ct = default) => await Set.FindAsync([id], ct);
    public void Add(T entity) => Set.Add(entity);
    public void Remove(T entity) => Set.Remove(entity);
    public Task SaveChangesAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);
}

public sealed class AccountRepository(ClaudeWalletDbContext db) : Repository<Account>(db), IAccountRepository;
public sealed class CategoryRepository(ClaudeWalletDbContext db) : Repository<Category>(db), ICategoryRepository;

public sealed class SubcategoryRepository(ClaudeWalletDbContext db) : Repository<Subcategory>(db), ISubcategoryRepository
{
    public async Task<IReadOnlyList<Subcategory>> ListByCategoryAsync(Guid categoryId, CancellationToken ct = default) =>
        await Set.Where(s => s.CategoryId == categoryId).ToListAsync(ct);

    public Task<bool> AnyForCategoryAsync(Guid categoryId, CancellationToken ct = default) =>
        Set.AnyAsync(s => s.CategoryId == categoryId, ct);
}

public sealed class TransactionRepository(ClaudeWalletDbContext db) : Repository<Transaction>(db), ITransactionRepository
{
    public async Task<IReadOnlyList<Transaction>> ListBetweenAsync(DateOnly from, DateOnly to, CancellationToken ct = default) =>
        await Set.Where(t => t.Date >= from && t.Date <= to).ToListAsync(ct);
    public Task<bool> AnyForAccountAsync(Guid accountId, CancellationToken ct = default) =>
        Set.AnyAsync(t => t.AccountId == accountId, ct);
    public Task<bool> AnyForCategoryAsync(Guid categoryId, CancellationToken ct = default) =>
        Set.AnyAsync(t => t.CategoryId == categoryId, ct);
    public Task<bool> AnyForSubcategoryAsync(Guid subcategoryId, CancellationToken ct = default) =>
        Set.AnyAsync(t => t.SubcategoryId == subcategoryId, ct);
}
