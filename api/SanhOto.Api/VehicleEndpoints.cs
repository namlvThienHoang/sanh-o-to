using Microsoft.AspNetCore.Http.Features;
using Microsoft.EntityFrameworkCore;

static class VehicleEndpoints
{
    public static void MapVehicleEndpoints(this WebApplication app)
    {
        app.MapGet("/api/vehicles", CatalogAsync);
        app.MapGet("/api/vehicles/{id}", DetailAsync);
        app.MapGet("/api/vehicle-comparisons", CompareAsync);
    }

    private static async Task<IResult> CatalogAsync(HttpContext context, CancellationToken cancellationToken)
    {
        var db = context.RequestServices.GetService<SanhOtoDbContext>();
        if (db is null)
            return DatabaseNotConfigured();

        var query = context.Request.Query;
        var vehicles = db.Vehicles.AsNoTracking();
        var group = query["nhom"];
        if (group.Count == 1 && group[0] is string groupCode &&
            groupCode is "sedan" or "suv" or "mpv" or "hatchback" or "pickup")
            vehicles = vehicles.Where(row => row.Group == groupCode);

        var keywords = query["q"];
        var key = keywords.Count == 1 ? VehicleContract.SearchKey(keywords[0]!) : "";
        if (key.Length > 0)
        {
            vehicles = vehicles.Where(row =>
                row.MakeKey.Contains(key) || row.ModelKey.Contains(key) || (row.MakeKey + row.ModelKey).Contains(key));
        }

        var documents = await vehicles.OrderBy(row => row.MakeKey).ThenBy(row => row.ModelKey)
            .ThenBy(row => row.VersionKey).ThenBy(row => row.Id)
            .Select(row => row.Document).ToListAsync(cancellationToken);
        return Results.Ok(new { items = documents.Select(document => VehicleContract.Summary(document)), total = documents.Count });
    }

    private static async Task<IResult> DetailAsync(string id, HttpContext context, CancellationToken cancellationToken)
    {
        if (!VehicleContract.IdPattern().IsMatch(id))
            return Results.NotFound(new { status = "not_found", requestedId = DecodeInvalidId(context, id) });

        var db = context.RequestServices.GetService<SanhOtoDbContext>();
        if (db is null)
            return DatabaseNotConfigured();

        if (VehicleContract.LegacyIds.TryGetValue(id, out var legacy))
        {
            var replacement = await db.Vehicles.AsNoTracking()
                .SingleOrDefaultAsync(row => row.Id == legacy.ReplacementId, cancellationToken);
            return Results.Ok(new
            {
                status = "legacy", requestedId = id, reason = legacy.Reason,
                replacement = replacement is null ? null : VehicleContract.Summary(replacement.Document)
            });
        }

        var vehicle = await db.Vehicles.AsNoTracking().SingleOrDefaultAsync(row => row.Id == id, cancellationToken);
        if (vehicle is null)
            return Results.NotFound(new { status = "not_found", requestedId = id });

        return Results.Ok(new { status = "found", vehicle = VehicleContract.Detail(vehicle.Document) });
    }

    private static string DecodeInvalidId(HttpContext context, string id)
    {
        // Routing preserves encoded slashes. Decode the original segment once for the 404 payload.
        if (!id.Contains('%') || context.Features.Get<IHttpRequestFeature>()?.RawTarget is not { } target)
            return id;

        var path = target.Split('?', 2)[0].TrimEnd('/');
        return Uri.UnescapeDataString(path[(path.LastIndexOf('/') + 1)..]);
    }

    private static async Task<IResult> CompareAsync(HttpContext context, CancellationToken cancellationToken)
    {
        var a = context.Request.Query["a"];
        var b = context.Request.Query["b"];
        if (a.Count == 0 || b.Count == 0)
            return InvalidPair("missing_parameter");
        if (a.Count != 1 || b.Count != 1)
            return InvalidPair("repeated_parameter");

        var idA = a[0]!;
        var idB = b[0]!;
        if (!VehicleContract.IdPattern().IsMatch(idA) || !VehicleContract.IdPattern().IsMatch(idB))
            return InvalidPair("invalid_id");
        if (idA == idB)
            return InvalidPair("duplicate_id");

        var db = context.RequestServices.GetService<SanhOtoDbContext>();
        if (db is null)
            return DatabaseNotConfigured();

        string[] ids = [LookupId(idA), LookupId(idB)];
        var vehicles = await db.Vehicles.AsNoTracking().Where(row => ids.Contains(row.Id))
            .ToDictionaryAsync(row => row.Id, StringComparer.Ordinal, cancellationToken);
        var slotA = ComparisonSlot(idA, vehicles.GetValueOrDefault(ids[0]));
        var slotB = ComparisonSlot(idB, vehicles.GetValueOrDefault(ids[1]));

        var status = !vehicles.ContainsKey(ids[0]) || !vehicles.ContainsKey(ids[1]) ? "unavailable"
            : idA == ids[0] && idB == ids[1] ? "ready" : "needs_confirmation";
        return Results.Ok(new { status, a = slotA, b = slotB });
    }

    private static string LookupId(string id) => VehicleContract.LegacyIds.TryGetValue(id, out var legacy)
        ? legacy.ReplacementId : id;

    private static object ComparisonSlot(string id, Vehicle? vehicle)
    {
        if (VehicleContract.LegacyIds.TryGetValue(id, out var legacy))
        {
            return new
            {
                status = "legacy", requestedId = id, reason = legacy.Reason,
                replacement = vehicle is null ? null : VehicleContract.Summary(vehicle.Document)
            };
        }

        if (vehicle is null)
            return new { status = "not_found", requestedId = id };

        return new { status = "found", requestedId = id, vehicle = VehicleContract.Summary(vehicle.Document, includeSpecifications: true) };
    }

    private static IResult InvalidPair(string reason) => Results.BadRequest(new { status = "invalid_pair", reason });

    private static IResult DatabaseNotConfigured() =>
        Results.Json(new { status = "not_configured" }, statusCode: StatusCodes.Status503ServiceUnavailable);
}
