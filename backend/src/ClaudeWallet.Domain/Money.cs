namespace ClaudeWallet.Domain;

/// <summary>Monto exacto con máximo 2 decimales. Puede ser negativo (saldos).</summary>
public readonly record struct Money
{
    public const decimal Limit = 1_000_000_000_000m;
    public decimal Amount { get; }

    private Money(decimal amount) => Amount = amount;

    public static Money Zero => new(0m);

    public static Money Of(decimal amount)
    {
        if (decimal.Round(amount, 2) != amount)
            throw new DomainException("El monto admite máximo 2 decimales.");
        if (Math.Abs(amount) > Limit)
            throw new DomainException("El monto excede el límite permitido.");
        return new Money(amount);
    }

    /// <summary>Monto de un movimiento: estrictamente mayor que cero.</summary>
    public static Money Positive(decimal amount) =>
        amount > 0 ? Of(amount) : throw new DomainException("El monto debe ser mayor que 0.");

    // Los resultados de operaciones no aplican el límite de entrada.
    public static Money operator +(Money a, Money b) => new(a.Amount + b.Amount);
    public static Money operator -(Money a, Money b) => new(a.Amount - b.Amount);
}
