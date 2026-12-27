using ClaudeWallet.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace ClaudeWallet.Infrastructure;

public class ClaudeWalletDbContext(DbContextOptions<ClaudeWalletDbContext> options) : DbContext(options)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Subcategory> Subcategories => Set<Subcategory>();
    public DbSet<Transaction> Transactions => Set<Transaction>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(GetType().Assembly);
}

// SQLite no tiene decimal nativo: se guardan centavos enteros, sin pérdida de precisión.
internal sealed class MoneyConverter() : ValueConverter<Money, long>(
    money => decimal.ToInt64(money.Amount * 100m),
    cents => Money.Of(cents / 100m));

internal sealed class AccountConfiguration : IEntityTypeConfiguration<Account>
{
    public void Configure(EntityTypeBuilder<Account> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).ValueGeneratedNever();
        b.Property(x => x.Name).HasMaxLength(80).IsRequired();
        b.Property(x => x.Type).HasConversion<string>();
        b.Property(x => x.InitialBalance).HasConversion<MoneyConverter>();
        b.Property(x => x.IsDefault).HasDefaultValue(false);
        b.HasIndex(x => x.IsDefault).IsUnique().HasFilter("\"IsDefault\" = 1");
    }
}

internal sealed class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).ValueGeneratedNever();
        b.Property(x => x.Name).HasMaxLength(80).IsRequired();
        b.Property(x => x.Type).HasConversion<string>();
        b.Property(x => x.Icon).HasMaxLength(64).IsRequired().HasDefaultValue(Category.DefaultIcon);
        b.Property(x => x.Color).HasMaxLength(7).IsRequired().HasDefaultValue(Category.DefaultColor);
    }
}

internal sealed class SubcategoryConfiguration : IEntityTypeConfiguration<Subcategory>
{
    public void Configure(EntityTypeBuilder<Subcategory> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).ValueGeneratedNever();
        b.Property(x => x.Name).HasMaxLength(80).IsRequired();
        b.Property(x => x.Icon).HasMaxLength(64);
        b.Property(x => x.Color).HasMaxLength(7);
        b.HasIndex(x => x.CategoryId);
        b.HasOne<Category>().WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
    }
}

internal sealed class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
{
    public void Configure(EntityTypeBuilder<Transaction> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).ValueGeneratedNever();
        b.Property(x => x.Description).HasMaxLength(200).IsRequired();
        b.Property(x => x.Type).HasConversion<string>();
        b.Property(x => x.Amount).HasConversion<MoneyConverter>();
        b.HasIndex(x => x.Date);
        b.HasOne<Account>().WithMany().HasForeignKey(x => x.AccountId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne<Category>().WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne<Subcategory>().WithMany().HasForeignKey(x => x.SubcategoryId).OnDelete(DeleteBehavior.Restrict);
    }
}
