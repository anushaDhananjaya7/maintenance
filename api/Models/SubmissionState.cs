namespace SmartMaintenance.Api.Models;
public class SubmissionState
{
    public int Id { get; set; }
    public string SubmissionId { get; set; } = string.Empty;
    public string TenantName { get; set; } = string.Empty;
    public string UnitLabel { get; set; } = string.Empty;
    public string PropertyId { get; set; } = string.Empty;
    public string RawText { get; set; } = string.Empty;
    public string? PhotoUrl { get; set; }
    public string CurrentPhase { get; set; } = "Submitted";
    public string StatusBadge { get; set; } = "Pending Review";
    public string? Category { get; set; }
    public string? Urgency { get; set; }
    public double Confidence { get; set; }
    public string? AiSummary { get; set; }
    public bool PredictionConfirmed { get; set; }
    public decimal? EstimatedCost { get; set; }
    public string? AssignedVendorName { get; set; }
    public int? VpiScore { get; set; }
    public bool RequiresApproval { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public int? TokensUsed { get; set; }
    public decimal? ApiCost { get; set; }
    public double? ProcessingSeconds { get; set; }
    public string? ClaudeReasoning { get; set; }
}
