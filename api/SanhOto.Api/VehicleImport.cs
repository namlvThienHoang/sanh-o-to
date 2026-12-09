using System.ComponentModel;
using System.Diagnostics;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Npgsql;

static class VehicleImport
{
    public static async Task<int> RunAsync(IServiceProvider services, string[] args)
    {
        if (args.Length > 1)
        {
            Console.Error.WriteLine("Cách dùng: import-vehicles [thư mục JSON]");
            return 1;
        }

        try
        {
            using var batch = await ReadValidatedBatchAsync(args.FirstOrDefault() ?? "data/vehicles");
            using var scope = services.CreateScope();
            var db = scope.ServiceProvider.GetService<SanhOtoDbContext>();
            if (db is null)
                throw new InvalidDataException("Thiếu cấu hình ConnectionStrings:Postgres.");

            await ImportAsync(db, batch.RootElement);
            return 0;
        }
        catch (Exception error) when (error is InvalidDataException or Win32Exception or JsonException
            or NpgsqlException or DbUpdateException)
        {
            var message = error is NpgsqlException or DbUpdateException
                ? "Giao dịch nhập thất bại. Kiểm tra kết nối PostgreSQL và migration."
                : error.Message;
            Console.Error.WriteLine(message);
            return 1;
        }
    }

    private static async Task<JsonDocument> ReadValidatedBatchAsync(string directory)
    {
        var startInfo = new ProcessStartInfo("node")
        {
            WorkingDirectory = FindRepositoryRoot(),
            UseShellExecute = false,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            StandardOutputEncoding = Encoding.UTF8,
            StandardErrorEncoding = Encoding.UTF8
        };
        startInfo.ArgumentList.Add("data/validate-vehicles.mjs");
        startInfo.ArgumentList.Add("--emit");
        startInfo.ArgumentList.Add(directory);
        using var process = Process.Start(startInfo) ?? throw new InvalidDataException("Không khởi động được Node.js.");
        var output = process.StandardOutput.ReadToEndAsync();
        var errors = process.StandardError.ReadToEndAsync();
        await process.WaitForExitAsync();
        if (process.ExitCode != 0)
            throw new InvalidDataException((await errors).Trim());

        return JsonDocument.Parse(await output);
    }

    private static string FindRepositoryRoot()
    {
        // dotnet run uses the project directory, even when invoked from the repository root.
        for (var directory = new DirectoryInfo(Directory.GetCurrentDirectory()); directory is not null;
             directory = directory.Parent)
        {
            if (File.Exists(Path.Combine(directory.FullName, "data", "validate-vehicles.mjs")))
                return directory.FullName;
        }

        throw new InvalidDataException("Không tìm thấy data/validate-vehicles.mjs. Chạy lệnh từ thư mục gốc của repo.");
    }

    private static async Task ImportAsync(SanhOtoDbContext db, JsonElement batch)
    {
        var documents = batch.EnumerateArray().ToDictionary(document => document.GetProperty("id").GetString()!,
            StringComparer.Ordinal);
        foreach (var id in documents.Keys.Where(VehicleContract.LegacyIds.ContainsKey))
            throw new InvalidDataException($"{id}.json — id dành cho URL prototype.");

        await using var transaction = await db.Database.BeginTransactionAsync();
        // Serialize importers while leaving HTTP reads free to see the last committed batch.
        await db.Database.ExecuteSqlRawAsync("LOCK TABLE vehicles IN SHARE ROW EXCLUSIVE MODE");
        var ids = documents.Keys.ToArray();
        var existing = await db.Vehicles.Where(row => ids.Contains(row.Id))
            .ToDictionaryAsync(row => row.Id, StringComparer.Ordinal);

        foreach (var (id, document) in documents)
        {
            if (existing.TryGetValue(id, out var row) && IdentityChange(row.Document, document) is { } field)
                throw new InvalidDataException($"{id}.json — {field}: dấu hiệu đổi cấu hình. Dùng ID mới cho hồ sơ khác.");
        }

        var created = 0;
        var updated = 0;
        foreach (var (id, document) in documents)
        {
            if (!existing.TryGetValue(id, out var vehicle))
            {
                vehicle = new Vehicle { Id = id };
                vehicle.SetDocument(document);
                db.Vehicles.Add(vehicle);
                created++;
            }
            else if (!JsonElement.DeepEquals(vehicle.Document, document))
            {
                vehicle.SetDocument(document);
                updated++;
            }
        }

        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        Console.WriteLine(JsonSerializer.Serialize(new { created, updated, unchanged = documents.Count - created - updated }));
    }

    private static string? IdentityChange(JsonElement previous, JsonElement next)
    {
        if (VerifiedValuesDiffer(previous.GetProperty("modelYear"), next.GetProperty("modelYear")))
            return "modelYear";
        if (VerifiedValuesDiffer(previous.GetProperty("specifications").GetProperty("powertrain"),
                next.GetProperty("specifications").GetProperty("powertrain")))
            return "specifications.powertrain";

        foreach (var field in new[] { "make", "model", "version" })
        {
            if (NameKey(previous, field) != NameKey(next, field)
                && (NameKey(previous, "configuration") != NameKey(next, "configuration")
                    || !IdentityUrls(previous).Intersect(IdentityUrls(next), StringComparer.Ordinal).Any()))
                return field;
        }

        return null;
    }

    private static bool VerifiedValuesDiffer(JsonElement previous, JsonElement next) =>
        previous.TryGetProperty("value", out var previousValue) && next.TryGetProperty("value", out var nextValue)
        && !JsonElement.DeepEquals(previousValue, nextValue);

    private static string NameKey(JsonElement document, string field) =>
        VehicleContract.SearchKey(document.GetProperty(field).GetString()!);

    private static IEnumerable<string> IdentityUrls(JsonElement document)
    {
        var sources = document.GetProperty("sources");
        return document.GetProperty("identitySourceIds").EnumerateArray()
            .Select(id => sources.GetProperty(id.GetString()!).GetProperty("url").GetString()!);
    }
}
