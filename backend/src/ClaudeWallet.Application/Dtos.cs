using System.ComponentModel.DataAnnotations;
using ClaudeWallet.Domain;

namespace ClaudeWallet.Application;

public record AccountRequest(
    [Required, StringLength(80)] string Name,
    [Required] AccountType? Type,
    [Required] decimal? InitialBalance);

public record CategoryRequest(
    [Required, StringLength(80)] string Name,
    [Required] TransactionType? Type);

public record SubcategoryRequest(
    [Required, StringLength(80)] string Name,
    [Required] Guid? CategoryId);

public record TransactionRequest(
    [Required, StringLength(200)] string Description,
    [Required] decimal? Amount,
    [Required] TransactionType? Type,
    [Required] DateOnly? Date,
    [Required] Guid? AccountId,
    [Required] Guid? CategoryId,
    Guid? SubcategoryId);

public record AccountResponse(Guid Id, string Name, AccountType Type, decimal InitialBalance);
public record CategoryResponse(Guid Id, string Name, TransactionType Type);
public record SubcategoryResponse(Guid Id, string Name, Guid CategoryId);
public record TransactionResponse(Guid Id, string Description, decimal Amount, TransactionType Type,
    DateOnly Date, Guid AccountId, Guid CategoryId, Guid? SubcategoryId);
public record AccountBalanceResponse(Guid AccountId, string Name, AccountType Type, decimal Balance);
public record SummaryResponse(decimal TotalBalance, decimal TotalIncome, decimal TotalExpense,
    IReadOnlyList<AccountBalanceResponse> Accounts);
