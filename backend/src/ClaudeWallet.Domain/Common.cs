namespace ClaudeWallet.Domain;

public class DomainException(string message) : Exception(message);

public sealed class NotFoundException(string entity, Guid id)
    : Exception($"No existe {entity} con id '{id}'.");

public enum AccountType { Cash, Bank, Credit }
public enum TransactionType { Income, Expense }

internal static class Guard
{
    public static string Text(string? value, string field, int max)
    {
        var text = value?.Trim();
        if (string.IsNullOrEmpty(text)) throw new DomainException($"{field} es obligatorio.");
        if (text.Length > max) throw new DomainException($"{field} admite máximo {max} caracteres.");
        return text;
    }

    public static T Defined<T>(T value, string field) where T : struct, Enum =>
        Enum.IsDefined(value) ? value : throw new DomainException($"{field} no es válido.");
}
