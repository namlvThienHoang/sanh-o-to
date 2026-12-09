using System.Text.Json;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SanhOto.Api.Migrations
{
    /// <inheritdoc />
    public partial class CreateVehicles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "vehicles",
                columns: table => new
                {
                    id = table.Column<string>(type: "text", nullable: false, collation: "C"),
                    vehicle_group = table.Column<string>(type: "text", nullable: false, computedColumnSql: "document->>'group'", stored: true),
                    make_key = table.Column<string>(type: "text", nullable: false, collation: "C"),
                    model_key = table.Column<string>(type: "text", nullable: false, collation: "C"),
                    version_key = table.Column<string>(type: "text", nullable: false, collation: "C"),
                    document = table.Column<JsonElement>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_vehicles", x => x.id);
                    table.CheckConstraint("ck_vehicles_document_id", "(document->>'id' = id) IS TRUE");
                    table.CheckConstraint("ck_vehicles_group", "vehicle_group IN ('sedan', 'suv', 'mpv')");
                    table.CheckConstraint("ck_vehicles_id", "id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'");
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "vehicles");
        }
    }
}
