namespace SmartMaintenance.Api.Models;
public class PredictionCache
{
    public int Id { get; set; }
    public string AssetId { get; set; } = string.Empty;
    public string UnitId { get; set; } = string.Empty;
    public string PropertyId { get; set; } = string.Empty;
    public string AssetType { get; set; } = string.Empty;
    public string AssetMakeModel { get; set; } = string.Empty;
    public string UnitLabel { get; set; } = string.Empty;
    public int RiskScore { get; set; }
    public string RiskLevel { get; set; } = "LOW";
    public string RiskReasons { get; set; } = string.Empty;
    public DateTime LastCalculated { get; set; } = DateTime.UtcNow;
}
