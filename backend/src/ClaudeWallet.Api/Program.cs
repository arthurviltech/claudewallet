using System.Text.Json;
using System.Text.Json.Serialization;
using ClaudeWallet.Api;
using ClaudeWallet.Application;
using ClaudeWallet.Domain;
using ClaudeWallet.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// 1) Base de datos: prioriza ConnectionStrings:DefaultConnection (env: ConnectionStrings__DefaultConnection),
//    o usa Database:Directory (env: Database__Directory) + claudewallet.db
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrWhiteSpace(connectionString))
{
    var dataDir = Path.GetFullPath(
        builder.Configuration["Database:Directory"] ?? "data",
        builder.Environment.ContentRootPath);
    Directory.CreateDirectory(dataDir);
    connectionString = $"Data Source={Path.Combine(dataDir, "claudewallet.db")}";
}

builder.Services.AddDbContext<ClaudeWalletDbContext>(o => o.UseSqlite(connectionString));

builder.Services.AddScoped<IAccountRepository, AccountRepository>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<ISubcategoryRepository, SubcategoryRepository>();
builder.Services.AddScoped<ITransactionRepository, TransactionRepository>();
builder.Services.AddScoped<AccountService>();
builder.Services.AddScoped<CategoryService>();
builder.Services.AddScoped<SubcategoryService>();
builder.Services.AddScoped<TransactionService>();
builder.Services.AddScoped<DashboardService>();
builder.Services.AddScoped<ExportService>();

builder.Services.AddControllers().AddJsonOptions(o =>
    o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.SnakeCaseUpper, allowIntegerValues: false)));
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddOpenApi();

// 2) CORS: usa los orígenes configurados (env: Cors__Origin) + defaults, sin AllowAnyOrigin()
var origins = (builder.Configuration["Cors:Origin"] ?? "")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    .Select(o => o.TrimEnd('/'))
    .Concat(new[]
    {
        "http://localhost:5173"
    })
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray();

builder.Services.AddCors(o =>
    o.AddDefaultPolicy(p => p
        .WithOrigins(origins)
        .AllowAnyHeader()
        .AllowAnyMethod()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
    DatabaseInitializer.Initialize(scope.ServiceProvider.GetRequiredService<ClaudeWalletDbContext>());

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseCors();
app.MapOpenApi();
app.MapScalarApiReference();
app.MapControllers();
app.Run();
