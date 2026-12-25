using ClaudeWallet.Domain;

namespace ClaudeWallet.Application;

public class DashboardService(IAccountRepository accounts, ITransactionRepository transactions)
{
    /// <summary>Los saldos son siempre actuales; year/month solo filtra ingresos y gastos.</summary>
    public async Task<SummaryResponse> GetSummaryAsync(int? year, int? month, CancellationToken ct = default)
    {
        var period = Period.Parse(year, month);
        var all = await transactions.ListAsync(ct);
        var inPeriod = period is null ? all : all.Where(t => t.Date >= period.From && t.Date <= period.To).ToList();
        var balances = (await accounts.ListAsync(ct))
            .Select(a => new AccountBalanceResponse(a.Id, a.Name, a.Type, BalanceCalculator.AccountBalance(a, all).Amount))
            .ToList();
        return new SummaryResponse(balances.Sum(b => b.Balance),
            BalanceCalculator.Income(inPeriod).Amount, BalanceCalculator.Expense(inPeriod).Amount, balances);
    }
}
