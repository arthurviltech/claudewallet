using ClaudeWallet.Application;
using ClaudeWallet.Domain;

namespace ClaudeWallet.Tests;

internal class FakeRepo<T>(params T[] seed) : IRepository<T>
{
    protected readonly List<T> Items = [.. seed];
    public Task<IReadOnlyList<T>> ListAsync(CancellationToken ct = default) => Task.FromResult<IReadOnlyList<T>>(Items.ToList());
    public Task<T?> GetAsync(Guid id, CancellationToken ct = default) =>
        Task.FromResult(Items.FirstOrDefault(x => (Guid)typeof(T).GetProperty("Id")!.GetValue(x)! == id));
    public void Add(T entity) => Items.Add(entity);
    public void Remove(T entity) => Items.Remove(entity);
    public Task SaveChangesAsync(CancellationToken ct = default) => Task.CompletedTask;
}

internal class FakeAccounts(params Account[] seed) : FakeRepo<Account>(seed), IAccountRepository;
internal class FakeCategories(params Category[] seed) : FakeRepo<Category>(seed), ICategoryRepository;

internal class FakeSubcategories(params Subcategory[] seed) : FakeRepo<Subcategory>(seed), ISubcategoryRepository
{
    public Task<IReadOnlyList<Subcategory>> ListByCategoryAsync(Guid categoryId, CancellationToken ct = default) =>
        Task.FromResult<IReadOnlyList<Subcategory>>(Items.Where(s => s.CategoryId == categoryId).ToList());
    public Task<bool> AnyForCategoryAsync(Guid categoryId, CancellationToken ct = default) =>
        Task.FromResult(Items.Any(s => s.CategoryId == categoryId));
}

internal class FakeTransactions(params Transaction[] seed) : FakeRepo<Transaction>(seed), ITransactionRepository
{
    public Task<IReadOnlyList<Transaction>> ListBetweenAsync(DateOnly from, DateOnly to, CancellationToken ct = default) =>
        Task.FromResult<IReadOnlyList<Transaction>>(Items.Where(t => t.Date >= from && t.Date <= to).ToList());
    public Task<bool> AnyForAccountAsync(Guid id, CancellationToken ct = default) => Task.FromResult(Items.Any(t => t.AccountId == id));
    public Task<bool> AnyForCategoryAsync(Guid id, CancellationToken ct = default) => Task.FromResult(Items.Any(t => t.CategoryId == id));
    public Task<bool> AnyForSubcategoryAsync(Guid id, CancellationToken ct = default) => Task.FromResult(Items.Any(t => t.SubcategoryId == id));
}

public class ApplicationTests
{
    private readonly Account _bank = Account.Create("Banco", AccountType.Bank, 100);
    private readonly Category _food = Category.Create("Comida", TransactionType.Expense);

    private Transaction Expense(int month, int day, decimal amount) =>
        Transaction.Create("Gasto", amount, TransactionType.Expense, new DateOnly(2026, month, day), _bank, _food);

    [Fact]
    public async Task Resumen_filtra_el_periodo_pero_mantiene_saldo_actual()
    {
        var service = new DashboardService(new FakeAccounts(_bank),
            new FakeTransactions(Expense(11, 30, 10), Expense(12, 1, 5), Expense(12, 31, 5)));
        var summary = await service.GetSummaryAsync(2026, 12);
        Assert.Equal(10m, summary.TotalExpense);
        Assert.Equal(80m, summary.TotalBalance);
    }

    [Fact]
    public void Periodo_cubre_el_mes_completo()
    {
        var period = Period.Parse(2028, 2)!;
        Assert.Equal(new DateOnly(2028, 2, 29), period.To);
    }

    [Fact]
    public void Periodo_exige_year_y_month_juntos() => Assert.Throws<DomainException>(() => Period.Parse(2026, null));

    [Fact]
    public async Task No_elimina_cuenta_con_movimientos()
    {
        var service = new AccountService(new FakeAccounts(_bank), new FakeTransactions(Expense(12, 1, 1)));
        await Assert.ThrowsAsync<DomainException>(() => service.DeleteAsync(_bank.Id));
    }

    [Fact]
    public async Task No_elimina_subcategoria_con_movimientos()
    {
        var sub = Subcategory.Create("Super", _food);
        var tx = Transaction.Create("Gasto", 1, TransactionType.Expense, new DateOnly(2026, 12, 1), _bank, _food, sub);
        var service = new SubcategoryService(new FakeSubcategories(sub), new FakeCategories(_food), new FakeTransactions(tx));
        await Assert.ThrowsAsync<DomainException>(() => service.DeleteAsync(sub.Id));
    }

    [Fact]
    public async Task No_mueve_subcategoria_con_movimientos_a_otra_categoria()
    {
        var other = Category.Create("Salud", TransactionType.Expense);
        var sub = Subcategory.Create("Super", _food);
        var tx = Transaction.Create("Gasto", 1, TransactionType.Expense, new DateOnly(2026, 12, 1), _bank, _food, sub);
        var service = new SubcategoryService(new FakeSubcategories(sub), new FakeCategories(_food, other), new FakeTransactions(tx));
        await Assert.ThrowsAsync<DomainException>(() =>
            service.UpdateAsync(sub.Id, new SubcategoryRequest("Super", other.Id)));
    }

    [Fact]
    public async Task Transaccion_rechaza_subcategoria_de_otra_categoria()
    {
        var other = Category.Create("Salud", TransactionType.Expense);
        var sub = Subcategory.Create("Farmacia", other);
        var service = new TransactionService(new FakeTransactions(), new FakeAccounts(_bank), new FakeCategories(_food, other), new FakeSubcategories(sub));
        await Assert.ThrowsAsync<DomainException>(() => service.CreateAsync(new TransactionRequest(
            "Compra", 10, TransactionType.Expense, new DateOnly(2026, 12, 1), _bank.Id, _food.Id, sub.Id)));
    }

    [Fact]
    public async Task Solo_una_cuenta_predeterminada_al_crear()
    {
        var first = Account.Create("Nómina", AccountType.Bank, 100, isDefault: true);
        var accounts = new FakeAccounts(first);
        var service = new AccountService(accounts, new FakeTransactions());

        var second = await service.CreateAsync(new AccountRequest("Caja", AccountType.Cash, 20, true));

        Assert.True(second.IsDefault);
        Assert.False(first.IsDefault);
        Assert.Single(await accounts.ListAsync(), a => a.IsDefault);
    }

    [Fact]
    public async Task Solo_una_cuenta_predeterminada_al_actualizar_y_al_usar_patch()
    {
        var first = Account.Create("Nómina", AccountType.Bank, 100, isDefault: true);
        var second = Account.Create("Caja", AccountType.Cash, 20);
        var accounts = new FakeAccounts(first, second);
        var service = new AccountService(accounts, new FakeTransactions());

        await service.UpdateAsync(second.Id, new AccountRequest("Caja", AccountType.Cash, 20, true));
        Assert.False(first.IsDefault);
        Assert.True(second.IsDefault);

        await service.SetDefaultAsync(first.Id);
        Assert.True(first.IsDefault);
        Assert.False(second.IsDefault);
        Assert.Single(await accounts.ListAsync(), a => a.IsDefault);
    }

    [Fact]
    public async Task Category_y_Subcategory_exponen_icono_y_color_resueltos()
    {
        var food = Category.Create("Comida", TransactionType.Expense, "Restaurant", "#E67E22");
        var super = Subcategory.Create("Súper", food);
        var categoryService = new CategoryService(new FakeCategories(food), new FakeTransactions(), new FakeSubcategories(super));
        var subService = new SubcategoryService(new FakeSubcategories(super), new FakeCategories(food), new FakeTransactions());

        var categoryResponse = await categoryService.GetAsync(food.Id);
        var subResponse = await subService.GetAsync(super.Id);

        Assert.Equal(("Restaurant", "#E67E22"), (categoryResponse.Icon, categoryResponse.Color));
        Assert.Null(subResponse.Icon);
        Assert.Equal(("Restaurant", "#E67E22"), (subResponse.EffectiveIcon, subResponse.EffectiveColor));
        await Assert.ThrowsAsync<DomainException>(() =>
            categoryService.CreateAsync(new CategoryRequest("Mala", TransactionType.Expense, "x", "zzzzzz")));
    }
}
