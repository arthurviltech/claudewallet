using System.Text.Json;
using System.Text.Json.Serialization;
using ClaudeWallet.Api;
using ClaudeWallet.Application;
using ClaudeWallet.Domain;
using ClaudeWallet.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

var dataDir = Path.GetFullPath(builder.Configuration["Database:Directory"] ?? "data", builder.Environment.ContentRootPath);
Directory.CreateDirectory(dataDir);
builder.Services.AddDbContext<ClaudeWalletDbContext>(o =>
    o.UseSqlite($"Data Source={Path.Combine(dataDir, "claudewallet.db")}"));

builder.Services.AddScoped<IAccountRepository, AccountRepository>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<ITransactionRepository, TransactionRepository>();
builder.Services.AddScoped<AccountService>();
builder.Services.AddScoped<CategoryService>();
builder.Services.AddScoped<TransactionService>();
builder.Services.AddScoped<DashboardService>();

builder.Services.AddControllers().AddJsonOptions(o =>
    o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.SnakeCaseUpper, allowIntegerValues: false)));
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddOpenApi();

// Cors:Origin admite varios orígenes separados por coma (env: Cors__Origin).
var origins = (builder.Configuration["Cors:Origin"] ?? "")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    .Append("http://localhost:5173")
    .Append("https://claudewallet.vercel.app").Distinct().ToArray();
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
    scope.ServiceProvider.GetRequiredService<ClaudeWalletDbContext>().Database.EnsureCreated();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseCors();
app.MapOpenApi();
app.MapScalarApiReference();
app.MapControllers();
app.Run();
