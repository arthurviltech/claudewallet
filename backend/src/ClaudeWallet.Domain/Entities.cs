namespace ClaudeWallet.Domain;

public class Account
{
    protected Account() { }
    public Guid Id { get; private set; }
    public string Name { get; private set; } = "";
    public AccountType Type { get; private set; }
    public Money InitialBalance { get; private set; }
    /// <summary>La unicidad a nivel global se garantiza en AccountService dentro de una sola transacción.</summary>
    public bool IsDefault { get; private set; }

    public static Account Create(string name, AccountType type, decimal initialBalance, bool isDefault = false)
    {
        var account = new Account { Id = Guid.NewGuid(), IsDefault = isDefault };
        account.Update(name, type, initialBalance);
        return account;
    }

    public void Update(string name, AccountType type, decimal initialBalance, bool? isDefault = null)
    {
        var validName = Guard.Text(name, "El nombre", 80);
        var validType = Guard.Defined(type, "El tipo de cuenta");
        var balance = Money.Of(initialBalance);
        if (validType == AccountType.Cash && balance.Amount < 0)
            throw new DomainException("Una cuenta de efectivo no puede iniciar en negativo.");
        (Name, Type, InitialBalance) = (validName, validType, balance);
        if (isDefault.HasValue) IsDefault = isDefault.Value;
    }

    public void MarkAsDefault() => IsDefault = true;
    public void UnsetDefault() => IsDefault = false;
}

public class Category
{
    public const string DefaultIcon = "Payments";
    public const string DefaultColor = "#14505C";

    protected Category() { }
    public Guid Id { get; private set; }
    public string Name { get; private set; } = "";
    public TransactionType Type { get; private set; }
    public string Icon { get; private set; } = DefaultIcon;
    public string Color { get; private set; } = DefaultColor;

    public static Category Create(string name, TransactionType type, string? icon = null, string? color = null)
    {
        var category = new Category { Id = Guid.NewGuid() };
        category.Update(name, type, icon ?? DefaultIcon, color ?? DefaultColor);
        return category;
    }

    public void Update(string name, TransactionType type, string? icon = null, string? color = null)
    {
        var validName = Guard.Text(name, "El nombre", 80);
        var validType = Guard.Defined(type, "El tipo de categoría");
        var validIcon = Guard.Icon(icon ?? Icon);
        var validColor = Guard.Color(color ?? Color);
        (Name, Type, Icon, Color) = (validName, validType, validIcon, validColor);
    }
}

public class Subcategory
{
    protected Subcategory() { }
    public Guid Id { get; private set; }
    public string Name { get; private set; } = "";
    public Guid CategoryId { get; private set; }
    /// <summary>Null = hereda el ícono/color de la categoría padre.</summary>
    public string? Icon { get; private set; }
    public string? Color { get; private set; }

    public static Subcategory Create(string name, Category category, string? icon = null, string? color = null)
    {
        var subcategory = new Subcategory { Id = Guid.NewGuid() };
        subcategory.Update(name, category, icon, color);
        return subcategory;
    }

    public void Update(string name, Category category, string? icon = null, string? color = null)
    {
        var validName = Guard.Text(name, "El nombre", 80);
        ArgumentNullException.ThrowIfNull(category);
        (Name, CategoryId) = (validName, category.Id);
        (Icon, Color) = (Guard.OptionalIcon(icon), Guard.OptionalColor(color));
    }

    public string EffectiveIcon(Category parent) => Icon ?? parent.Icon;
    public string EffectiveColor(Category parent) => Color ?? parent.Color;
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
