namespace ClaudeWallet.Domain;

public class Account
{
    protected Account() { }
    public Guid Id { get; private set; }
    public string Name { get; private set; } = "";
    public AccountType Type { get; private set; }
    public Money InitialBalance { get; private set; }

    public static Account Create(string name, AccountType type, decimal initialBalance)
    {
        var account = new Account { Id = Guid.NewGuid() };
        account.Update(name, type, initialBalance);
        return account;
    }

    public void Update(string name, AccountType type, decimal initialBalance)
    {
        var validName = Guard.Text(name, "El nombre", 80);
        var validType = Guard.Defined(type, "El tipo de cuenta");
        var balance = Money.Of(initialBalance);
        if (validType == AccountType.Cash && balance.Amount < 0)
            throw new DomainException("Una cuenta de efectivo no puede iniciar en negativo.");
        (Name, Type, InitialBalance) = (validName, validType, balance);
    }
}

public class Category
{
    protected Category() { }
    public Guid Id { get; private set; }
    public string Name { get; private set; } = "";
    public TransactionType Type { get; private set; }

    public static Category Create(string name, TransactionType type)
    {
        var category = new Category { Id = Guid.NewGuid() };
        category.Update(name, type);
        return category;
    }

    public void Update(string name, TransactionType type)
    {
        var validName = Guard.Text(name, "El nombre", 80);
        var validType = Guard.Defined(type, "El tipo de categoría");
        (Name, Type) = (validName, validType);
    }
}

public class Subcategory
{
    protected Subcategory() { }
    public Guid Id { get; private set; }
    public string Name { get; private set; } = "";
    public Guid CategoryId { get; private set; }

    public static Subcategory Create(string name, Category category)
    {
        var subcategory = new Subcategory { Id = Guid.NewGuid() };
        subcategory.Update(name, category);
        return subcategory;
    }

    public void Update(string name, Category category)
    {
        var validName = Guard.Text(name, "El nombre", 80);
        ArgumentNullException.ThrowIfNull(category);
        (Name, CategoryId) = (validName, category.Id);
    }
}

public class Transaction
{
    protected Transaction() { }
    public Guid Id { get; private set; }
    public string Description { get; private set; } = "";
    public Money Amount { get; private set; }
    public TransactionType Type { get; private set; }
    public DateOnly Date { get; private set; }
    public Guid AccountId { get; private set; }
    public Guid CategoryId { get; private set; }
    public Guid? SubcategoryId { get; private set; }

    public static Transaction Create(string description, decimal amount, TransactionType type,
        DateOnly date, Account account, Category category, Subcategory? subcategory = null)
    {
        var transaction = new Transaction { Id = Guid.NewGuid() };
        transaction.Update(description, amount, type, date, account, category, subcategory);
        return transaction;
    }

    public void Update(string description, decimal amount, TransactionType type,
        DateOnly date, Account account, Category category, Subcategory? subcategory = null)
    {
        var text = Guard.Text(description, "La descripción", 200);
        var money = Money.Positive(amount);
        var validType = Guard.Defined(type, "El tipo de transacción");
        if (date.Year is < 1900 or > 2100)
            throw new DomainException("La fecha debe estar entre 1900 y 2100.");
        if (category.Type != validType)
            throw new DomainException("La categoría no corresponde al tipo de transacción.");
        if (subcategory is not null && subcategory.CategoryId != category.Id)
            throw new DomainException("La subcategoría no pertenece a la categoría seleccionada.");
        (Description, Amount, Type, Date) = (text, money, validType, date);
        (AccountId, CategoryId, SubcategoryId) = (account.Id, category.Id, subcategory?.Id);
    }
}
