using System.Globalization;
using System.IO.Compression;
using System.Text;
using ClaudeWallet.Domain;

namespace ClaudeWallet.Application;

public sealed record ExportArchive(string FileName, IReadOnlyDictionary<string, string> Files)
{
    /// <summary>Genera el ZIP en memoria; cada CSV se escribe en UTF-8 con BOM para Excel.</summary>
    public byte[] ToZip()
    {
        using var memory = new MemoryStream();
        using (var archive = new ZipArchive(memory, ZipArchiveMode.Create, leaveOpen: true))
        {
            var encoding = new UTF8Encoding(encoderShouldEmitUTF8Identifier: true);
            foreach (var (name, csv) in Files)
            {
                var entry = archive.CreateEntry(name, CompressionLevel.Optimal);
                using var stream = entry.Open();
                using var writer = new StreamWriter(stream, encoding);
                writer.Write(csv);
            }
        }
        return memory.ToArray();
    }
}

public class ExportService(IAccountRepository accounts, ICategoryRepository categories,
    ISubcategoryRepository subcategories, ITransactionRepository transactions)
{
    public static string FileNameFor(DateOnly date) => $"claudewallet-export-{date:yyyy-MM-dd}.zip";

    public async Task<ExportArchive> BuildAsync(DateOnly? exportDate = null, CancellationToken ct = default)
    {
        var accs = (await accounts.ListAsync(ct)).OrderBy(a => a.Name, StringComparer.Ordinal).ToList();
        var cats = (await categories.ListAsync(ct)).OrderBy(c => c.Name, StringComparer.Ordinal).ToList();
        var subs = (await subcategories.ListAsync(ct)).OrderBy(s => s.Name, StringComparer.Ordinal).ToList();
        var txs = (await transactions.ListAsync(ct)).OrderByDescending(t => t.Date).ToList();

        var accById = accs.ToDictionary(a => a.Id);
        var catById = cats.ToDictionary(c => c.Id);
        var subById = subs.ToDictionary(s => s.Id);
        var nameOrEmpty = (string? s) => s ?? "";
        static string Amount(decimal value) => value.ToString("0.00", CultureInfo.InvariantCulture);
        static string Flag(bool value) => value ? "true" : "false";
        static string TypeName<T>(T value) where T : struct, Enum => value.ToString().ToUpperInvariant();

        var files = new Dictionary<string, string>
        {
            ["accounts.csv"] = Csv.Build([
                ["Id", "Name", "Type", "InitialBalance", "IsDefault"],
                .. accs.Select(a => new[] { a.Id.ToString(), a.Name, TypeName(a.Type), Amount(a.InitialBalance.Amount), Flag(a.IsDefault) })
            ]),
            ["categories.csv"] = Csv.Build([
                ["Id", "Name", "Type", "Icon", "Color"],
                .. cats.Select(c => new[] { c.Id.ToString(), c.Name, TypeName(c.Type), c.Icon, c.Color })
            ]),
            ["subcategories.csv"] = Csv.Build([
                ["Id", "Name", "CategoryId", "CategoryName", "Icon", "Color", "EffectiveIcon", "EffectiveColor"],
                .. subs.Select(s => new[]
                {
                    s.Id.ToString(), s.Name, s.CategoryId.ToString(),
                    nameOrEmpty(catById.GetValueOrDefault(s.CategoryId)?.Name),
                    nameOrEmpty(s.Icon), nameOrEmpty(s.Color),
                    catById.TryGetValue(s.CategoryId, out var parent) ? s.EffectiveIcon(parent) : "",
                    catById.TryGetValue(s.CategoryId, out var parent2) ? s.EffectiveColor(parent2) : ""
                })
            ]),
            ["transactions.csv"] = Csv.Build([
                ["Id", "Date", "Description", "Type", "Amount", "AccountId", "AccountName",
                    "CategoryId", "CategoryName", "Icon", "Color", "SubcategoryId", "SubcategoryName",
                    "SubcategoryIcon", "SubcategoryColor"],
                .. txs.Select(t =>
                {
                    var cat = catById.GetValueOrDefault(t.CategoryId);
                    var sub = t.SubcategoryId is Guid sid ? subById.GetValueOrDefault(sid) : null;
                    return new[]
                    {
                        t.Id.ToString(), t.Date.ToString("yyyy-MM-dd"), t.Description, TypeName(t.Type),
                        Amount(t.Amount.Amount), t.AccountId.ToString(), nameOrEmpty(accById.GetValueOrDefault(t.AccountId)?.Name),
                        t.CategoryId.ToString(), nameOrEmpty(cat?.Name),
                        cat is null ? "" : nameOrEmpty(sub is null ? cat.Icon : sub.EffectiveIcon(cat)),
                        cat is null ? "" : nameOrEmpty(sub is null ? cat.Color : sub.EffectiveColor(cat)),
                        nameOrEmpty(t.SubcategoryId?.ToString()), nameOrEmpty(sub?.Name),
                        nameOrEmpty(sub?.Icon), nameOrEmpty(sub?.Color)
                    };
                })
            ])
        };

        return new ExportArchive(FileNameFor(exportDate ?? DateOnly.FromDateTime(DateTime.UtcNow)), files);
    }
}
