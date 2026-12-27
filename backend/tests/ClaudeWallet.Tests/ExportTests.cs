using System.IO.Compression;
using System.Text;
using ClaudeWallet.Application;
using ClaudeWallet.Domain;

namespace ClaudeWallet.Tests;

public class ExportTests
{
    [Theory]
    [InlineData("simple", "simple")]
    [InlineData("a,b", "\"a,b\"")]
    [InlineData("dir \"A\"", "\"dir \"\"A\"\"\"")]
    [InlineData("línea 1\nlínea 2", "\"línea 1\nlínea 2\"")]
    [InlineData("línea 1\r\nlínea 2", "\"línea 1\r\nlínea 2\"")]
    [InlineData("", "")]
    [InlineData(null, "")]
    public void Csv_escapea_comas_comillas_y_saltos_de_linea(string? input, string expected) =>
        Assert.Equal(expected, Csv.Escape(input));

    [Fact]
    public void Csv_fila_escapa_cada_campo() =>
        Assert.Equal("\"Súper, \"\"A\"\"\",10.50", Csv.Row("Súper, \"A\"", "10.50"));

    [Fact]
    public async Task Export_genera_zip_en_memoria_con_csv_por_entidad_y_bom_utf8()
    {
        var bank = Account.Create("Banco, \"Principal\"", AccountType.Bank, 100, isDefault: true);
        var cash = Account.Create("Caja\nChica", AccountType.Cash, 20);
        var food = Category.Create("Comida", TransactionType.Expense, "Restaurant", "#E67E22");
        var super = Subcategory.Create("Súper \"Diario\"", food);
        var tx = Transaction.Create("Compra, grande\ncon nota", 350.50m, TransactionType.Expense,
            new DateOnly(2026, 12, 15), bank, food, super);

        var service = new ExportService(
            new FakeAccounts(bank, cash),
            new FakeCategories(food),
            new FakeSubcategories(super),
            new FakeTransactions(tx));

        var archive = await service.BuildAsync(new DateOnly(2026, 12, 26));
        Assert.Equal("claudewallet-export-2026-12-26.zip", archive.FileName);
        Assert.Equal(["accounts.csv", "categories.csv", "subcategories.csv", "transactions.csv"],
            archive.Files.Keys.OrderBy(k => k).ToArray());

        using var zip = new ZipArchive(new MemoryStream(archive.ToZip()), ZipArchiveMode.Read);
        Assert.Equal(4, zip.Entries.Count);

        var accountCsv = ReadEntry(zip, "accounts.csv");
        Assert.StartsWith("Id,Name,Type,InitialBalance,IsDefault", accountCsv);
        Assert.Contains("\"Banco, \"\"Principal\"\"\",BANK,100.00,true", accountCsv);
        Assert.Contains("\"Caja\nChica\",CASH,20.00,false", accountCsv);

        var categoryCsv = ReadEntry(zip, "categories.csv");
        Assert.StartsWith("Id,Name,Type,Icon,Color", categoryCsv);
        Assert.Contains("Comida,EXPENSE,Restaurant,#E67E22", categoryCsv);

        var subCsv = ReadEntry(zip, "subcategories.csv");
        Assert.StartsWith("Id,Name,CategoryId,CategoryName,Icon,Color,EffectiveIcon,EffectiveColor", subCsv);
        Assert.Contains($"\"Súper \"\"Diario\"\"\",{food.Id},Comida,,,Restaurant,#E67E22", subCsv);

        var txCsv = ReadEntry(zip, "transactions.csv");
        Assert.StartsWith("Id,Date,Description,Type,Amount,AccountId,AccountName,", txCsv);
        Assert.Contains("2026-12-15,\"Compra, grande\ncon nota\",EXPENSE,350.50", txCsv);
        Assert.Contains($"\"Banco, \"\"Principal\"\"\",{food.Id},Comida,Restaurant,#E67E22,{super.Id}", txCsv);
    }

    private static string ReadEntry(ZipArchive zip, string name)
    {
        var entry = zip.GetEntry(name) ?? throw new FileNotFoundException(name);
        using var source = entry.Open();
        using var buffer = new MemoryStream();
        source.CopyTo(buffer);
        var bytes = buffer.ToArray();
        Assert.Equal(new byte[] { 0xEF, 0xBB, 0xBF }, bytes[..3]);
        return new UTF8Encoding(encoderShouldEmitUTF8Identifier: false).GetString(bytes, 3, bytes.Length - 3);
    }
}
