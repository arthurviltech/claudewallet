using ClaudeWallet.Domain;
using ClaudeWallet.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace ClaudeWallet.Tests;

public class SchemaMigrationTests
{
    [Fact]
    public void Evoluciona_esquema_antiguo_sin_perder_datos_y_asigna_valores_seguros()
    {
        var path = Path.Combine(Path.GetTempPath(), $"cw-test-{Guid.NewGuid():N}.db");
        try
        {
            var options = new DbContextOptionsBuilder<ClaudeWalletDbContext>()
                .UseSqlite($"Data Source={path};Pooling=False").Options;
            var accountId = Guid.NewGuid().ToString();
            var categoryId = Guid.NewGuid().ToString();
            var subId = Guid.NewGuid().ToString();

            using (var db = new ClaudeWalletDbContext(options))
            {
                db.Database.ExecuteSqlRaw("""
                    CREATE TABLE "Accounts" (
                        "Id" TEXT NOT NULL CONSTRAINT "PK_Accounts" PRIMARY KEY,
                        "Name" TEXT NOT NULL,
                        "Type" TEXT NOT NULL,
                        "InitialBalance" INTEGER NOT NULL);
                    CREATE TABLE "Categories" (
                        "Id" TEXT NOT NULL CONSTRAINT "PK_Categories" PRIMARY KEY,
                        "Name" TEXT NOT NULL,
                        "Type" TEXT NOT NULL);
                    CREATE TABLE "Subcategories" (
                        "Id" TEXT NOT NULL CONSTRAINT "PK_Subcategories" PRIMARY KEY,
                        "Name" TEXT NOT NULL,
                        "CategoryId" TEXT NOT NULL,
                        CONSTRAINT "FK_Subcategories_Categories_CategoryId" FOREIGN KEY ("CategoryId") REFERENCES "Categories" ("Id") ON DELETE RESTRICT);
                    CREATE TABLE "Transactions" (
                        "Id" TEXT NOT NULL CONSTRAINT "PK_Transactions" PRIMARY KEY,
                        "Description" TEXT NOT NULL,
                        "Amount" INTEGER NOT NULL,
                        "Type" TEXT NOT NULL,
                        "Date" TEXT NOT NULL,
                        "AccountId" TEXT NOT NULL,
                        "CategoryId" TEXT NOT NULL,
                        "SubcategoryId" TEXT NULL,
                        CONSTRAINT "FK_Transactions_Accounts_AccountId" FOREIGN KEY ("AccountId") REFERENCES "Accounts" ("Id") ON DELETE RESTRICT,
                        CONSTRAINT "FK_Transactions_Categories_CategoryId" FOREIGN KEY ("CategoryId") REFERENCES "Categories" ("Id") ON DELETE RESTRICT,
                        CONSTRAINT "FK_Transactions_Subcategories_SubcategoryId" FOREIGN KEY ("SubcategoryId") REFERENCES "Subcategories" ("Id") ON DELETE RESTRICT);
                    """);
                db.Database.ExecuteSqlRaw(
                    "INSERT INTO \"Accounts\" (\"Id\",\"Name\",\"Type\",\"InitialBalance\") VALUES ({0},'Nómina','Bank',10000)", accountId);
                db.Database.ExecuteSqlRaw(
                    "INSERT INTO \"Categories\" (\"Id\",\"Name\",\"Type\") VALUES ({0},'Comida','Expense')", categoryId);
                db.Database.ExecuteSqlRaw(
                    "INSERT INTO \"Subcategories\" (\"Id\",\"Name\",\"CategoryId\") VALUES ({0},'Súper',{1})", subId, categoryId);
                db.Database.ExecuteSqlRaw(
                    "INSERT INTO \"Transactions\" (\"Id\",\"Description\",\"Amount\",\"Type\",\"Date\",\"AccountId\",\"CategoryId\") VALUES ({0},'Súper',{1},'Expense','2026-12-15',{2},{3})",
                    Guid.NewGuid().ToString(), 35050, accountId, categoryId);
            }

            using (var db = new ClaudeWalletDbContext(options))
            {
                DatabaseInitializer.Initialize(db);

                var account = db.Accounts.Single();
                var category = db.Categories.Single();
                var sub = db.Subcategories.Single();
                Assert.Equal("Nómina", account.Name);
                Assert.True(account.IsDefault);
                Assert.Equal("Comida", category.Name);
                Assert.Equal("Restaurant", category.Icon);
                Assert.Equal("#E67E22", category.Color);
                Assert.Null(sub.Icon);
                Assert.Equal("Restaurant", sub.EffectiveIcon(category));
                Assert.Single(db.Transactions.ToList());
            }

            // Re-inicializar no sobrescribe apariencia elegida por el usuario.
            using (var db = new ClaudeWalletDbContext(options))
            {
                db.Database.ExecuteSqlRaw(
                    "UPDATE \"Categories\" SET \"Icon\" = {0}, \"Color\" = {1} WHERE \"Id\" = {2}",
                    Category.DefaultIcon, Category.DefaultColor, categoryId);
            }
            using (var db = new ClaudeWalletDbContext(options))
            {
                DatabaseInitializer.Initialize(db);
                var cat = db.Categories.Single();
                Assert.Equal(Category.DefaultIcon, cat.Icon);
                Assert.Equal(Category.DefaultColor, cat.Color);
            }

            // Idempotente y aplica el índice único de cuenta default.
            using (var db = new ClaudeWalletDbContext(options))
            {
                DatabaseInitializer.Initialize(db);
                db.Accounts.Add(Account.Create("Caja", AccountType.Cash, 10, isDefault: true));
                Assert.Throws<DbUpdateException>(() => db.SaveChanges());
            }
        }
        finally
        {
            if (File.Exists(path)) File.Delete(path);
        }
    }

    [Fact]
    public void Evoluciona_esquema_pre_subcategorias_sin_perder_datos()
    {
        var path = Path.Combine(Path.GetTempPath(), $"cw-test-{Guid.NewGuid():N}.db");
        try
        {
            var options = new DbContextOptionsBuilder<ClaudeWalletDbContext>()
                .UseSqlite($"Data Source={path};Pooling=False").Options;
            var accountId = Guid.NewGuid().ToString().ToUpperInvariant();
            var categoryId = Guid.NewGuid().ToString().ToUpperInvariant();

            using (var db = new ClaudeWalletDbContext(options))
            {
                db.Database.ExecuteSqlRaw("""
                    CREATE TABLE "Accounts" (
                        "Id" TEXT NOT NULL CONSTRAINT "PK_Accounts" PRIMARY KEY,
                        "Name" TEXT NOT NULL,
                        "Type" TEXT NOT NULL,
                        "InitialBalance" INTEGER NOT NULL);
                    CREATE TABLE "Categories" (
                        "Id" TEXT NOT NULL CONSTRAINT "PK_Categories" PRIMARY KEY,
                        "Name" TEXT NOT NULL,
                        "Type" TEXT NOT NULL);
                    CREATE TABLE "Transactions" (
                        "Id" TEXT NOT NULL CONSTRAINT "PK_Transactions" PRIMARY KEY,
                        "Description" TEXT NOT NULL,
                        "Amount" INTEGER NOT NULL,
                        "Type" TEXT NOT NULL,
                        "Date" TEXT NOT NULL,
                        "AccountId" TEXT NOT NULL,
                        "CategoryId" TEXT NOT NULL,
                        CONSTRAINT "FK_Transactions_Accounts_AccountId" FOREIGN KEY ("AccountId") REFERENCES "Accounts" ("Id") ON DELETE RESTRICT,
                        CONSTRAINT "FK_Transactions_Categories_CategoryId" FOREIGN KEY ("CategoryId") REFERENCES "Categories" ("Id") ON DELETE RESTRICT);
                    """);
                db.Database.ExecuteSqlRaw(
                    "INSERT INTO \"Accounts\" (\"Id\",\"Name\",\"Type\",\"InitialBalance\") VALUES ({0},'Nómina','Bank',10000)", accountId);
                db.Database.ExecuteSqlRaw(
                    "INSERT INTO \"Categories\" (\"Id\",\"Name\",\"Type\") VALUES ({0},'Alimentos','Expense')", categoryId);
                db.Database.ExecuteSqlRaw(
                    "INSERT INTO \"Transactions\" (\"Id\",\"Description\",\"Amount\",\"Type\",\"Date\",\"AccountId\",\"CategoryId\") VALUES ({0},'Súper',{1},'Expense','2026-12-15',{2},{3})",
                    Guid.NewGuid().ToString(), 35050, accountId, categoryId);
            }

            using (var db = new ClaudeWalletDbContext(options))
            {
                DatabaseInitializer.Initialize(db);
                Assert.True(db.Accounts.Single().IsDefault);
                Assert.Equal("Restaurant", db.Categories.Single().Icon);
                Assert.Equal("#E67E22", db.Categories.Single().Color);
                Assert.Null(db.Transactions.Single().SubcategoryId);
                db.Subcategories.Add(Subcategory.Create("Súper", db.Categories.Single(), null, null));
                db.SaveChanges();
                Assert.Single(db.Subcategories.ToList());
            }

            using (var db = new ClaudeWalletDbContext(options))
            {
                DatabaseInitializer.Initialize(db);
                Assert.Single(db.Accounts.ToList());
                Assert.Single(db.Categories.ToList());
                Assert.Single(db.Subcategories.ToList());
                Assert.Single(db.Transactions.ToList());
            }
        }
        finally
        {
            if (File.Exists(path)) File.Delete(path);
        }
    }
}
