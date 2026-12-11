using alealamia.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace alealamia.Infrastructure.Configurations;

public class SolutionConfiguration : IEntityTypeConfiguration<Solution>
{
    public void Configure(EntityTypeBuilder<Solution> b)
    {
        b.ToTable("Solutions");
        b.HasKey(x => x.Id);
        b.Property(x => x.Slug).IsRequired().HasMaxLength(60);
        b.Property(x => x.Name).IsRequired().HasMaxLength(150);
        b.Property(x => x.Tagline).IsRequired().HasMaxLength(250);
        b.Property(x => x.Description).IsRequired().HasMaxLength(4000);
        b.Property(x => x.Features).IsRequired().HasMaxLength(4000);
        b.Property(x => x.NameAr).IsRequired().HasMaxLength(150);
        b.Property(x => x.TaglineAr).IsRequired().HasMaxLength(250);
        b.Property(x => x.DescriptionAr).IsRequired().HasMaxLength(4000);
        b.Property(x => x.FeaturesAr).IsRequired().HasMaxLength(4000);
        b.Property(x => x.DemoUrl).HasMaxLength(500);
        b.Property(x => x.Price).IsRequired().HasPrecision(18, 2);
        b.Property(x => x.CustomizationPrice).HasPrecision(18, 2);
        b.Property(x => x.MonthlyFee).IsRequired().HasPrecision(18, 2);
        b.Property(x => x.Category).IsRequired().HasMaxLength(20);
        b.Property(x => x.SortOrder).IsRequired();
        b.Property(x => x.IsActive).IsRequired();
        b.Property(x => x.CreatedAt).IsRequired().HasColumnType("datetime2");
        b.Property(x => x.UpdatedAt).HasColumnType("datetime2");

        b.HasIndex(x => x.Slug).IsUnique();

        b.HasOne<Service>()
            .WithMany()
            .HasForeignKey(x => x.ServiceId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
