using alealamia.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace alealamia.Infrastructure.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(ApplicationDbContext))]
    [Migration("20261209000000_AddSolutionArabicContent")]
    public partial class AddSolutionArabicContent : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(name: "NameAr", table: "Solutions", type: "nvarchar(150)", maxLength: 150, nullable: false, defaultValue: "");
            migrationBuilder.AddColumn<string>(name: "TaglineAr", table: "Solutions", type: "nvarchar(250)", maxLength: 250, nullable: false, defaultValue: "");
            migrationBuilder.AddColumn<string>(name: "DescriptionAr", table: "Solutions", type: "nvarchar(4000)", maxLength: 4000, nullable: false, defaultValue: "");
            migrationBuilder.AddColumn<string>(name: "FeaturesAr", table: "Solutions", type: "nvarchar(4000)", maxLength: 4000, nullable: false, defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "NameAr", table: "Solutions");
            migrationBuilder.DropColumn(name: "TaglineAr", table: "Solutions");
            migrationBuilder.DropColumn(name: "DescriptionAr", table: "Solutions");
            migrationBuilder.DropColumn(name: "FeaturesAr", table: "Solutions");
        }
    }
}
