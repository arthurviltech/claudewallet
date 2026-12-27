using ClaudeWallet.Domain;
using Microsoft.EntityFrameworkCore;

namespace ClaudeWallet.Infrastructure;

/// <summary>
/// El MVP usa EnsureCreated(). Esta evolución incremental crea tablas y columnas nuevas en BD
/// existentes (sin borrar datos), aplica valores seguros y garantiza los índices del modelo.
/// </summary>
public static class DatabaseInitializer
{
    public static void Initialize(ClaudeWalletDbContext db)
    {
        db.Database.EnsureCreated();
        var connection = db.Database.GetDbConnection();
        var wasClosed = connection.State != System.Data.ConnectionState.Open;
        if (wasClosed) connection.Open();
        try
        {
            // EnsureCreated() solo crea una BD vacía: en BD antiguas faltan tablas completas.
            CreateTableIfMissing(connection, "Subcategories", """
                CREATE TABLE "Subcategories" (
                    "Id" TEXT NOT NULL CONSTRAINT "PK_Subcategories" PRIMARY KEY,
                    "Name" TEXT NOT NULL,
                    "CategoryId" TEXT NOT NULL,
                    "Icon" TEXT NULL,
                    "Color" TEXT NULL,
                    CONSTRAINT "FK_Subcategories_Categories_CategoryId" FOREIGN KEY ("CategoryId") REFERENCES "Categories" ("Id") ON DELETE RESTRICT)
                """);

            // Centinela vacío: permite distinguir categorías migradas sin apariencia de
            // categorías cuyo usuario eligió explícitamente el ícono/color por defecto.
            AddColumnIfMissing(connection, "Accounts", "IsDefault", "INTEGER NOT NULL DEFAULT 0");
            AddColumnIfMissing(connection, "Categories", "Icon", "TEXT NOT NULL DEFAULT ''");
            AddColumnIfMissing(connection, "Categories", "Color", "TEXT NOT NULL DEFAULT ''");
            AddColumnIfMissing(connection, "Subcategories", "Icon", "TEXT NULL");
            AddColumnIfMissing(connection, "Subcategories", "Color", "TEXT NULL");
            AddColumnIfMissing(connection, "Transactions", "SubcategoryId", "TEXT NULL");

            Execute(connection, "CREATE UNIQUE INDEX IF NOT EXISTS \"IX_Accounts_IsDefault\" ON \"Accounts\" (\"IsDefault\") WHERE \"IsDefault\" = 1");
            Execute(connection, "CREATE INDEX IF NOT EXISTS \"IX_Subcategories_CategoryId\" ON \"Subcategories\" (\"CategoryId\")");
            Execute(connection, "CREATE INDEX IF NOT EXISTS \"IX_Transactions_SubcategoryId\" ON \"Transactions\" (\"SubcategoryId\")");
            BackfillDefaultAccount(connection);
            BackfillCategoryAppearance(connection);
        }
        finally
        {
            if (wasClosed) connection.Close();
        }
    }

    private static bool TableExists(System.Data.Common.DbConnection connection, string table)
    {
        using var cmd = connection.CreateCommand();
        cmd.CommandText = "SELECT COUNT(*) FROM \"sqlite_master\" WHERE \"type\" = 'table' AND \"name\" = $name";
        AddParameter(cmd, "$name", table);
        return Convert.ToInt64(cmd.ExecuteScalar()) > 0;
    }

    private static void CreateTableIfMissing(System.Data.Common.DbConnection connection, string table, string definition)
    {
        if (TableExists(connection, table)) return;
        Execute(connection, definition);
    }

    private static void AddColumnIfMissing(System.Data.Common.DbConnection connection, string table, string column, string definition)
    {
        using var pragma = connection.CreateCommand();
        pragma.CommandText = $"PRAGMA table_info(\"{table}\")";
        using var reader = pragma.ExecuteReader();
        while (reader.Read())
            if (string.Equals(reader.GetString(1), column, StringComparison.OrdinalIgnoreCase)) return;
        reader.Close();
        Execute(connection, $"ALTER TABLE \"{table}\" ADD COLUMN \"{column}\" {definition}");
    }

    private static void BackfillDefaultAccount(System.Data.Common.DbConnection connection)
    {
        using var check = connection.CreateCommand();
        check.CommandText = "SELECT COUNT(*) FROM \"Accounts\" WHERE \"IsDefault\" = 1";
        if (Convert.ToInt64(check.ExecuteScalar()) > 0) return;
        Execute(connection,
            "UPDATE \"Accounts\" SET \"IsDefault\" = 1 WHERE \"rowid\" = (SELECT MIN(\"rowid\") FROM \"Accounts\")");
    }

    private static void BackfillCategoryAppearance(System.Data.Common.DbConnection connection)
    {
        using var query = connection.CreateCommand();
        query.CommandText = "SELECT \"Id\", \"Name\", \"Icon\", \"Color\" FROM \"Categories\"";
        using var reader = query.ExecuteReader();
        var updates = new List<(string Id, string Icon, string Color)>();
        while (reader.Read())
        {
            var id = reader.GetString(0);
            var icon = reader.IsDBNull(2) ? "" : reader.GetString(2);
            var color = reader.IsDBNull(3) ? "" : reader.GetString(3);
            if (string.IsNullOrWhiteSpace(icon) && string.IsNullOrWhiteSpace(color))
            {
                var (suggestedIcon, suggestedColor) = SuggestAppearance(reader.GetString(1));
                updates.Add((id, suggestedIcon, suggestedColor));
            }
            else if (string.IsNullOrWhiteSpace(icon) || string.IsNullOrWhiteSpace(color))
            {
                updates.Add((id,
                    string.IsNullOrWhiteSpace(icon) ? Category.DefaultIcon : icon,
                    string.IsNullOrWhiteSpace(color) ? Category.DefaultColor : color));
            }
        }
        reader.Close();

        foreach (var (id, icon, color) in updates)
        {
            using var cmd = connection.CreateCommand();
            cmd.CommandText = "UPDATE \"Categories\" SET \"Icon\" = $icon, \"Color\" = $color WHERE \"Id\" = $id";
            AddParameter(cmd, "$icon", icon);
            AddParameter(cmd, "$color", color);
            AddParameter(cmd, "$id", id);
            cmd.ExecuteNonQuery();
        }
    }

    private static (string Icon, string Color) SuggestAppearance(string name)
    {
        var text = name.ToLowerInvariant();
        string[] keys = ["comida", "alimento", "restaurante", "café", "cafe", "despensa", "súper", "super", "food", "dining"];
        if (keys.Any(k => text.Contains(k))) return ("Restaurant", "#E67E22");
        if (text.Contains("transporte") || text.Contains("auto") || text.Contains("gasolina") || text.Contains("uber"))
            return ("DirectionsCar", "#2980B9");
        if (text.Contains("hogar") || text.Contains("casa") || text.Contains("renta") || text.Contains("servicio"))
            return ("Home", "#8E44AD");
        if (text.Contains("salud") || text.Contains("médic") || text.Contains("medic") || text.Contains("farmacia"))
            return ("MedicalServices", "#E74C3C");
        if (text.Contains("ropa") || text.Contains("compra") || text.Contains("shopping"))
            return ("ShoppingBag", "#D35400");
        if (text.Contains("sueldo") || text.Contains("salario") || text.Contains("ingreso") || text.Contains("nómina"))
            return ("Payments", "#1B7A4B");
        if (text.Contains("educa") || text.Contains("curso") || text.Contains("libro"))
            return ("School", "#2C3E50");
        if (text.Contains("entreten") || text.Contains("ocio") || text.Contains("cine"))
            return ("Movie", "#9B59B6");
        return (Category.DefaultIcon, Category.DefaultColor);
    }

    private static void AddParameter(System.Data.Common.DbCommand command, string name, object value)
    {
        var parameter = command.CreateParameter();
        parameter.ParameterName = name;
        parameter.Value = value;
        command.Parameters.Add(parameter);
    }

    private static void Execute(System.Data.Common.DbConnection connection, string sql)
    {
        using var cmd = connection.CreateCommand();
        cmd.CommandText = sql;
        cmd.ExecuteNonQuery();
    }
}
