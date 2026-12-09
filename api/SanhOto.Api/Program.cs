using Microsoft.EntityFrameworkCore;

var importing = args is ["import-vehicles", ..];
var builder = WebApplication.CreateBuilder(importing ? [] : args);
var connectionString = builder.Configuration.GetConnectionString("Postgres");

if (!string.IsNullOrWhiteSpace(connectionString))
{
    builder.Services.AddDbContext<SanhOtoDbContext>(options => options.UseNpgsql(connectionString));
}

var app = builder.Build();

if (importing)
{
    Environment.ExitCode = await VehicleImport.RunAsync(app.Services, args[1..]);
    await app.DisposeAsync();
    return;
}

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.MapGet("/health/db", async (HttpContext context, CancellationToken cancellationToken) =>
{
    var db = context.RequestServices.GetService<SanhOtoDbContext>();
    if (db is null)
    {
        return Results.Json(new { status = "not_configured" }, statusCode: StatusCodes.Status503ServiceUnavailable);
    }

    return await db.Database.CanConnectAsync(cancellationToken)
        ? Results.Ok(new { status = "ok" })
        : Results.Json(new { status = "unavailable" }, statusCode: StatusCodes.Status503ServiceUnavailable);
});

app.MapVehicleEndpoints();
app.Run();
