using System.Text.Json;
using Microsoft.EntityFrameworkCore;

sealed class SanhOtoDbContext(DbContextOptions<SanhOtoDbContext> options) : DbContext(options)
{
    public DbSet<Vehicle> Vehicles => Set<Vehicle>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var vehicle = modelBuilder.Entity<Vehicle>();
        vehicle.ToTable("vehicles", table =>
        {
            table.HasCheckConstraint("ck_vehicles_id", "id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'");
            table.HasCheckConstraint("ck_vehicles_document_id", "(document->>'id' = id) IS TRUE");
            table.HasCheckConstraint("ck_vehicles_group", "vehicle_group IN ('sedan', 'suv', 'mpv', 'hatchback', 'pickup')");
        });
        vehicle.HasKey(row => row.Id);
        vehicle.Property(row => row.Id).HasColumnName("id").UseCollation("C").ValueGeneratedNever();
        vehicle.Property(row => row.Group).HasColumnName("vehicle_group").IsRequired()
            .HasComputedColumnSql("document->>'group'", stored: true);
        vehicle.Property(row => row.MakeKey).HasColumnName("make_key").UseCollation("C");
        vehicle.Property(row => row.ModelKey).HasColumnName("model_key").UseCollation("C");
        vehicle.Property(row => row.VersionKey).HasColumnName("version_key").UseCollation("C");
        vehicle.Property(row => row.Document).HasColumnName("document").HasColumnType("jsonb");
    }
}

sealed class Vehicle
{
    public required string Id { get; init; }
    public string Group { get; private set; } = null!;
    public string MakeKey { get; private set; } = null!;
    public string ModelKey { get; private set; } = null!;
    public string VersionKey { get; private set; } = null!;
    public JsonElement Document { get; private set; }

    public void SetDocument(JsonElement document)
    {
        MakeKey = VehicleContract.SearchKey(document.GetProperty("make").GetString()!);
        ModelKey = VehicleContract.SearchKey(document.GetProperty("model").GetString()!);
        VersionKey = VehicleContract.SearchKey(document.GetProperty("version").GetString()!);
        Document = document;
    }
}
