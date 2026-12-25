using ClaudeWallet.Domain;

namespace ClaudeWallet.Application;

public class AccountService(IAccountRepository accounts, ITransactionRepository transactions)
{
    public async Task<IReadOnlyList<AccountResponse>> ListAsync(CancellationToken ct = default) =>
        (await accounts.ListAsync(ct)).Select(Map).ToList();

    public async Task<AccountResponse> GetAsync(Guid id, CancellationToken ct = default) => Map(await FindAsync(id, ct));

    public async Task<AccountResponse> CreateAsync(AccountRequest r, CancellationToken ct = default)
    {
        var account = Account.Create(r.Name, r.Type!.Value, r.InitialBalance!.Value);
        accounts.Add(account);
        await accounts.SaveChangesAsync(ct);
        return Map(account);
    }

    public async Task<AccountResponse> UpdateAsync(Guid id, AccountRequest r, CancellationToken ct = default)
    {
        var account = await FindAsync(id, ct);
        account.Update(r.Name, r.Type!.Value, r.InitialBalance!.Value);
        await accounts.SaveChangesAsync(ct);
        return Map(account);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var account = await FindAsync(id, ct);
        if (await transactions.AnyForAccountAsync(id, ct))
            throw new DomainException("No puedes eliminar una cuenta con transacciones.");
        accounts.Remove(account);
        await accounts.SaveChangesAsync(ct);
    }

    private async Task<Account> FindAsync(Guid id, CancellationToken ct) =>
        await accounts.GetAsync(id, ct) ?? throw new NotFoundException("la cuenta", id);

    private static AccountResponse Map(Account a) => new(a.Id, a.Name, a.Type, a.InitialBalance.Amount);
}
