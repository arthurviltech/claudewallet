using ClaudeWallet.Domain;

namespace ClaudeWallet.Application;

public record Period(DateOnly From, DateOnly To)
{
    /// <summary>Devuelve null (todo el historial) si no se envía año ni mes.</summary>
    public static Period? Parse(int? year, int? month)
    {
        if (year is null && month is null) return null;
        if (year is null || month is null) throw new DomainException("Envía year y month juntos.");
        if (year is < 1900 or > 2100 || month is < 1 or > 12) throw new DomainException("year o month fuera de rango.");
        var from = new DateOnly(year.Value, month.Value, 1);
        return new Period(from, from.AddMonths(1).AddDays(-1));
    }
}
