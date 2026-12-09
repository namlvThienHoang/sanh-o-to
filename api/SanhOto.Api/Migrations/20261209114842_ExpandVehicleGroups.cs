using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SanhOto.Api.Migrations
{
    /// <inheritdoc />
    public partial class ExpandVehicleGroups : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_vehicles_group",
                table: "vehicles");

            migrationBuilder.AddCheckConstraint(
                name: "ck_vehicles_group",
                table: "vehicles",
                sql: "vehicle_group IN ('sedan', 'suv', 'mpv', 'hatchback', 'pickup')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_vehicles_group",
                table: "vehicles");

            migrationBuilder.AddCheckConstraint(
                name: "ck_vehicles_group",
                table: "vehicles",
                sql: "vehicle_group IN ('sedan', 'suv', 'mpv')");
        }
    }
}
