namespace ClaudeWallet.Domain;

public interface IRepository<T>
{
    Task<IReadOnlyList<T>> ListAsync(CancellationToken ct = default);
    Task<T?> GetAsync(Guid id, CancellationToken ct = default);
    void Add(T entity);
    void Remove(T entity);
    Task SaveChangesAsync(CancellationToken ct = default);
}

public interface IAccountRepository : IRepository<Account>;
public interface ICategoryRepository : IRepository<Category>;

public interface ISubcategoryRepository : IRepository<Subcategory>
{
    Task<IReadOnlyList<Subcategory>> ListByCategoryAsync(Guid categoryId, CancellationToken ct = default);
    Task<bool> AnyForCategoryAsync(Guid categoryId, CancellationToken ct = default);
}

public interface ITransactionRepository : IRepository<Transaction>
{
    /// <param name="from">Inclusivo.</param>
    /// <param name="to">Inclusivo.</param>
    Task<IReadOnlyList<Transaction>> ListBetweenAsync(DateOnly from, DateOnly to, CancellationToken ct = default);
    Task<bool> AnyForAccountAsync(Guid accountId, CancellationToken ct = default);
    Task<bool> AnyForCategoryAsync(Guid categoryId, CancellationToken ct = default);
    Task<bool> AnyForSubcategoryAsync(Guid subcategoryId, CancellationToken ct = default);
}
