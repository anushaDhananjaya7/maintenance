using Microsoft.EntityFrameworkCore;
using SmartMaintenance.Api.Models;

namespace SmartMaintenance.Api.Data;

public class AmrDbContext : DbContext
{
    public AmrDbContext(DbContextOptions<AmrDbContext> options) : base(options) { }

    public DbSet<SubmissionState> Submissions => Set<SubmissionState>();
    public DbSet<PredictionCache> Predictions => Set<PredictionCache>();
    public DbSet<VendorPerformanceIndex> Vendors => Set<VendorPerformanceIndex>();
    public DbSet<ManagementAgreementCache> Agreements => Set<ManagementAgreementCache>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<SubmissionState>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.SubmissionId).IsUnique();
            e.HasIndex(x => x.StatusBadge);
            e.HasIndex(x => x.CreatedAt);
            e.Property(x => x.EstimatedCost).HasColumnType("decimal(10,2)");
        });

        modelBuilder.Entity<PredictionCache>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.UnitId);
            e.HasIndex(x => x.RiskScore);
        });

        modelBuilder.Entity<VendorPerformanceIndex>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.VendorId).IsUnique();
            e.HasIndex(x => x.VpiScore);
            e.Property(x => x.AverageCost).HasColumnType("decimal(10,2)");
        });

        modelBuilder.Entity<ManagementAgreementCache>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.PropertyId).IsUnique();
            e.Property(x => x.FeePercentage).HasColumnType("decimal(5,4)");
            e.Property(x => x.FeeCap).HasColumnType("decimal(10,2)");
        });
    }
}
