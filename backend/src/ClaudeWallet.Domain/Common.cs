using System.Text.RegularExpressions;

namespace ClaudeWallet.Domain;

public class DomainException(string message) : Exception(message);

public sealed class NotFoundException(string entity, Guid id)
    : Exception($"No existe {entity} con id '{id}'.");

public enum AccountType { Cash, Bank, Credit }
public enum TransactionType { Income, Expense }

internal static partial class Guard
{
    [GeneratedRegex("^[A-Z][A-Za-z0-9]{0,63}$")]
    private static partial Regex IconPattern();

    [GeneratedRegex("^#[0-9A-Fa-f]{6}$")]
    private static partial Regex HexColorPattern();

    public static string Text(string? value, string field, int max)
    {
        var text = value?.Trim();
        if (string.IsNullOrEmpty(text)) throw new DomainException($"{field} es obligatorio.");
        if (text.Length > max) throw new DomainException($"{field} admite máximo {max} caracteres.");
        return text;
    }

    public static string Icon(string? value, string field = "El ícono")
    {
        var icon = value?.Trim();
        if (string.IsNullOrEmpty(icon)) throw new DomainException($"{field} es obligatorio.");
        if (!IconPattern().IsMatch(icon))
            throw new DomainException($"{field} debe ser un nombre de ícono de Material (ej. 'Restaurant').");
        return icon;
    }

    public static string? OptionalIcon(string? value, string field = "El ícono") =>
        string.IsNullOrWhiteSpace(value) ? null : Icon(value, field);

    public static string Color(string? value, string field = "El color")
    {
        var color = value?.Trim().ToUpperInvariant();
        if (color is null || !HexColorPattern().IsMatch(color))
            throw new DomainException($"{field} debe ser un código hexadecimal válido #RRGGBB.");
        return color;
    }

    public static string? OptionalColor(string? value, string field = "El color") =>
        string.IsNullOrWhiteSpace(value) ? null : Color(value, field);

    public static T Defined<T>(T value, string field) where T : struct, Enum =>
        Enum.IsDefined(value) ? value : throw new DomainException($"{field} no es válido.");
}
