namespace SmartMaintenance.Api.Models;
public class VendorPerformanceIndex
{
    public int Id { get; set; }
    public string VendorId { get; set; } = string.Empty;
    public string VendorName { get; set; } = string.Empty;
    public string Trades { get; set; } = string.Empty;
    public string GeoZone { get; set; } = string.Empty;
    public bool IsLicensed { get; set; }
    public int VpiScore { get; set; }
    public int FirstTripRate { get; set; }
    public int SentimentScore { get; set; }
    public decimal AverageCost { get; set; }
    public int JobsCompleted { get; set; }
    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
}
