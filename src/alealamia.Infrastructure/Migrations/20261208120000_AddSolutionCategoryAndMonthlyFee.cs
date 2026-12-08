using alealamia.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace alealamia.Infrastructure.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(ApplicationDbContext))]
    [Migration("20261208120000_AddSolutionCategoryAndMonthlyFee")]
    public partial class AddSolutionCategoryAndMonthlyFee : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Category",
                table: "Solutions",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "other");

            migrationBuilder.AddColumn<decimal>(
                name: "MonthlyFee",
                table: "Solutions",
                type: "decimal(18,2)",
                precision: 18,
                scale: 2,
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "Category", table: "Solutions");
            migrationBuilder.DropColumn(name: "MonthlyFee", table: "Solutions");
        }
    }
}
