using ClaudeWallet.Domain;

namespace ClaudeWallet.Tests;

public class DomainTests
{
    private static readonly DateOnly Day = new(2026, 12, 15);

    [Theory]
    [InlineData(0)]
    [InlineData(-5)]
    public void Money_Positive_rechaza_cero_y_negativos(int value) =>
        Assert.Throws<DomainException>(() => Money.Positive(value));

    [Fact]
    public void Money_rechaza_mas_de_dos_decimales() => Assert.Throws<DomainException>(() => Money.Of(1.005m));

    [Fact]
    public void Money_suma_y_resta_sin_error_de_redondeo() =>
        Assert.Equal(0.2m, (Money.Of(0.1m) + Money.Of(0.2m) - Money.Of(0.1m)).Amount);

    [Fact]
    public void Account_exige_nombre_y_no_muta_si_falla()
    {
        var account = Account.Create("Banco", AccountType.Bank, 10);
        Assert.Throws<DomainException>(() => account.Update(" ", AccountType.Cash, 1));
        Assert.Equal("Banco", account.Name);
        Assert.Equal(AccountType.Bank, account.Type);
    }

    [Fact]
    public void Efectivo_no_admite_saldo_inicial_negativo() =>
        Assert.Throws<DomainException>(() => Account.Create("Caja", AccountType.Cash, -1));

    [Fact]
    public void Category_se_puede_renombrar()
    {
        var category = Category.Create("Comida", TransactionType.Expense);
        category.Update("  Despensa ", TransactionType.Expense);
        Assert.Equal("Despensa", category.Name);
    }

    [Fact]
    public void Subcategory_pertenece_a_categoria()
    {
        var category = Category.Create("Comida", TransactionType.Expense);
        var sub = Subcategory.Create("Super", category);
        Assert.Equal(category.Id, sub.CategoryId);
        Assert.Equal("Super", sub.Name);
    }

    [Fact]
    public void Transaction_exige_categoria_del_mismo_tipo()
    {
        var account = Account.Create("Banco", AccountType.Bank, 0);
        var salary = Category.Create("Sueldo", TransactionType.Income);
        Assert.Throws<DomainException>(() =>
            Transaction.Create("x", 1, TransactionType.Expense, Day, account, salary));
    }

    [Fact]
    public void Transaction_exige_subcategoria_de_la_misma_categoria()
    {
        var account = Account.Create("Banco", AccountType.Bank, 0);
        var food = Category.Create("Comida", TransactionType.Expense);
        var health = Category.Create("Salud", TransactionType.Expense);
        var pharmacy = Subcategory.Create("Farmacia", health);
        Assert.Throws<DomainException>(() =>
            Transaction.Create("x", 1, TransactionType.Expense, Day, account, food, pharmacy));
    }

    [Fact]
    public void Transaction_rechaza_fecha_sin_asignar()
    {
        var account = Account.Create("Banco", AccountType.Bank, 0);
        var food = Category.Create("Comida", TransactionType.Expense);
        Assert.Throws<DomainException>(() =>
            Transaction.Create("x", 1, TransactionType.Expense, default, account, food));
    }

    [Fact]
    public void Category_valida_icono_y_color_hexadecimal()
    {
        var category = Category.Create("Comida", TransactionType.Expense, "Restaurant", "#e67e22");
        Assert.Equal("Restaurant", category.Icon);
        Assert.Equal("#E67E22", category.Color);

        Assert.Throws<DomainException>(() => category.Update("Comida", TransactionType.Expense, "restaurant", "#E67E22"));
        Assert.Throws<DomainException>(() => category.Update("Comida", TransactionType.Expense, "Restaurant!", "#E67E22"));
        Assert.Throws<DomainException>(() => category.Update("Comida", TransactionType.Expense, "", "#E67E22"));
        Assert.Throws<DomainException>(() => category.Update("Comida", TransactionType.Expense, "Restaurant", "#GGG"));
        Assert.Throws<DomainException>(() => category.Update("Comida", TransactionType.Expense, "Restaurant", "E67E22"));
        Assert.Equal(("Restaurant", "#E67E22"), (category.Icon, category.Color));
    }

    [Fact]
    public void Category_usa_apariencia_por_defecto_cuando_se_omite()
    {
        var category = Category.Create("Otros", TransactionType.Expense);
        Assert.Equal(Category.DefaultIcon, category.Icon);
        Assert.Equal(Category.DefaultColor, category.Color);
    }

    [Fact]
    public void Subcategory_hereda_icono_y_color_del_padre_si_no_define_los_suyos()
    {
        var category = Category.Create("Comida", TransactionType.Expense, "Restaurant", "#E67E22");
        var inherited = Subcategory.Create("Supermercado", category);
        var custom = Subcategory.Create("Restaurantes", category, "LunchDining", "#2980B9");

        Assert.Null(inherited.Icon);
        Assert.Null(inherited.Color);
        Assert.Equal("Restaurant", inherited.EffectiveIcon(category));
        Assert.Equal("#E67E22", inherited.EffectiveColor(category));
        Assert.Equal("LunchDining", custom.EffectiveIcon(category));
        Assert.Equal("#2980B9", custom.EffectiveColor(category));
        Assert.Throws<DomainException>(() => Subcategory.Create("Mal", category, "bad-icon", null));
        Assert.Throws<DomainException>(() => Subcategory.Create("Mal", category, null, "rojo"));
    }

    [Fact]
    public void Account_puede_marcarse_y_desmarcarse_como_default()
    {
        var account = Account.Create("Banco", AccountType.Bank, 10);
        Assert.False(account.IsDefault);
        account.MarkAsDefault();
        Assert.True(account.IsDefault);
        account.UnsetDefault();
        Assert.False(account.IsDefault);
        Assert.True(Account.Create("Caja", AccountType.Cash, 0, isDefault: true).IsDefault);
    }

    [Fact]
    public void Calcula_ingresos_gastos_y_saldo_por_cuenta()
    {
        var bank = Account.Create("Banco", AccountType.Bank, 100);
        var cash = Account.Create("Caja", AccountType.Cash, 50);
        var salary = Category.Create("Sueldo", TransactionType.Income);
        var food = Category.Create("Comida", TransactionType.Expense);
        Transaction[] items =
        [
            Transaction.Create("Pago", 1000, TransactionType.Income, Day, bank, salary),
            Transaction.Create("Súper", 200.50m, TransactionType.Expense, Day, bank, food),
            Transaction.Create("Tacos", 20, TransactionType.Expense, Day, cash, food)
        ];
        Assert.Equal(1000m, BalanceCalculator.Income(items).Amount);
        Assert.Equal(220.50m, BalanceCalculator.Expense(items).Amount);
        Assert.Equal(899.50m, BalanceCalculator.AccountBalance(bank, items).Amount);
        Assert.Equal(30m, BalanceCalculator.AccountBalance(cash, items).Amount);
    }
}
