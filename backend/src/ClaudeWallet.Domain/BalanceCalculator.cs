namespace ClaudeWallet.Domain;

public static class BalanceCalculator
{
    public static Money Income(IEnumerable<Transaction> items) => Sum(items, TransactionType.Income);
    public static Money Expense(IEnumerable<Transaction> items) => Sum(items, TransactionType.Expense);

    public static Money AccountBalance(Account account, IEnumerable<Transaction> items)
    {
        var own = items.Where(t => t.AccountId == account.Id).ToList();
        return account.InitialBalance + Income(own) - Expense(own);
    }

    private static Money Sum(IEnumerable<Transaction> items, TransactionType type) =>
        items.Where(t => t.Type == type).Aggregate(Money.Zero, (total, t) => total + t.Amount);
}
