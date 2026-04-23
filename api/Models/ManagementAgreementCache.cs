namespace SmartMaintenance.Api.Models;
public class ManagementAgreementCache
{
    public int Id { get; set; }
    public string PropertyId { get; set; } = string.Empty;
    public string PropertyName { get; set; } = string.Empty;
    public string OwnerName { get; set; } = string.Empty;
    public decimal FeePercentage { get; set; }
    public decimal? FeeCap { get; set; }
    public string RoutingPriority { get; set; } = "SATISFACTION";
    public bool IsActive { get; set; } = true;
}
