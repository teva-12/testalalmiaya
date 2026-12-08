using alealamia.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace alealamia.Infrastructure.Configurations;

public class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> b)
    {
        b.ToTable("AuditLogs");
        b.HasKey(x => x.Id);
        b.Property(x => x.UserId).HasMaxLength(450);
        b.Property(x => x.Role).HasMaxLength(50);
        b.Property(x => x.Method).IsRequired().HasMaxLength(10);
        b.Property(x => x.Action).IsRequired().HasMaxLength(200);
        b.Property(x => x.Path).IsRequired().HasMaxLength(400);
        b.Property(x => x.StatusCode).IsRequired();
        b.Property(x => x.IpAddress).HasMaxLength(64);
        b.Property(x => x.CreatedAt).IsRequired().HasColumnType("datetime2");

        b.HasIndex(x => x.CreatedAt);
        b.HasIndex(x => x.UserId);
    }
}
