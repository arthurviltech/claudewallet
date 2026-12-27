using System.Text;

namespace ClaudeWallet.Application;

/// <summary>Escape RFC 4180 para campos con comas, comillas o saltos de línea.</summary>
public static class Csv
{
    public static string Escape(string? value)
    {
        if (string.IsNullOrEmpty(value)) return "";
        if (value.IndexOfAny([',', '"', '\r', '\n']) < 0) return value;
        return $"\"{value.Replace("\"", "\"\"")}\"";
    }

    public static string Row(params string?[] fields) => string.Join(',', fields.Select(Escape));

    public static string Build(IEnumerable<string?[]> rows) =>
        string.Join("\r\n", rows.Select(r => Row(r))) + "\r\n";
}
