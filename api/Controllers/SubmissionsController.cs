using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartMaintenance.Api.Data;
using SmartMaintenance.Api.Models;
using System.Text;
using System.Text.Json;

namespace SmartMaintenance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SubmissionsController : ControllerBase
{
    private readonly AmrDbContext _db;
    private readonly IConfiguration _config;
    private readonly HttpClient _http;

    public SubmissionsController(AmrDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
        _http = new HttpClient();
    }

    // GET all submissions ordered by newest first
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var submissions = await _db.Submissions
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();
        return Ok(submissions);
    }

    // GET single submission by id
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var submission = await _db.Submissions.FindAsync(id);
        if (submission == null) return NotFound();
        return Ok(submission);
    }

    // POST create new submission and call Claude
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSubmissionRequest request)
    {
        // Create record immediately
        var submission = new SubmissionState
        {
            SubmissionId = $"SUB-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}",
            TenantName = request.TenantName,
            UnitLabel = request.UnitLabel,
            PropertyId = request.PropertyId,
            RawText = request.RawText,
            StatusBadge = "Pending Review",
            CurrentPhase = "Submitted",
            RequiresApproval = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        // Check prediction cache for this unit
        var prediction = await _db.Predictions
            .FirstOrDefaultAsync(p => p.UnitLabel == request.UnitLabel
                && (p.RiskLevel == "HIGH" || p.RiskLevel == "CRITICAL"));
        if (prediction != null)
        {
            submission.PredictionConfirmed = true;
        }

        _db.Submissions.Add(submission);
        await _db.SaveChangesAsync();

        // Call Claude for analysis
        try
        {
            var apiKey = _config["Claude:ApiKey"] ?? "";
            var model = _config["Claude:Model"] ?? "claude-opus-4-5";

            if (!string.IsNullOrEmpty(apiKey))
            {
                var prompt = $@"You are analyzing a maintenance request from a tenant.
Raw tenant text: ""{request.RawText}""

Return ONLY valid JSON with no markdown, no explanation:
{{
  ""category"": ""one of: Plumbing, HVAC, Electrical, Appliance, General"",
  ""urgency"": ""one of: LOW, MEDIUM, HIGH, EMERGENCY"",
  ""confidence"": 0.0 to 1.0,
  ""summary"": ""one sentence professional summary of the issue""
}}";

                var payload = new
                {
                    model,
                    max_tokens = 256,
                    messages = new[] { new { role = "user", content = prompt } }
                };

                _http.DefaultRequestHeaders.Clear();
                _http.DefaultRequestHeaders.Add("x-api-key", apiKey);
                _http.DefaultRequestHeaders.Add("anthropic-version", "2023-06-01");

                var response = await _http.PostAsync(
                    "https://api.anthropic.com/v1/messages",
                    new StringContent(JsonSerializer.Serialize(payload),
                        Encoding.UTF8, "application/json"));

                if (response.IsSuccessStatusCode)
                {
                    var body = await response.Content.ReadAsStringAsync();
                    var doc = JsonDocument.Parse(body);
                    var text = doc.RootElement
                        .GetProperty("content")[0]
                        .GetProperty("text").GetString() ?? "";

                    var clean = text.Trim().TrimStart('`');
                    if (clean.StartsWith("json")) clean = clean[4..];
                    clean = clean.Trim('`').Trim();

                    var result = JsonDocument.Parse(clean);
                    submission.Category = result.RootElement.GetProperty("category").GetString();
                    submission.Urgency = result.RootElement.GetProperty("urgency").GetString();
                    submission.Confidence = result.RootElement.GetProperty("confidence").GetDouble();
                    submission.AiSummary = result.RootElement.GetProperty("summary").GetString();
                    submission.StatusBadge = submission.Urgency == "EMERGENCY"
                        ? "Needs Attention" : "Pending Review";
                }
            }
        }
        catch
        {
            // Claude failed - leave fields null, human will review
            submission.AiSummary = "AI analysis unavailable. Please review manually.";
        }

        submission.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(submission);
    }

    // POST approve a submission
    [HttpPost("{id}/approve")]
    public async Task<IActionResult> Approve(int id)
    {
        var submission = await _db.Submissions.FindAsync(id);
        if (submission == null) return NotFound();
        submission.StatusBadge = "Approved";
        submission.CurrentPhase = "Approved";
        submission.ApprovedAt = DateTime.UtcNow;
        submission.RequiresApproval = false;
        submission.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(submission);
    }

    // POST reject a submission
    [HttpPost("{id}/reject")]
    public async Task<IActionResult> Reject(int id)
    {
        var submission = await _db.Submissions.FindAsync(id);
        if (submission == null) return NotFound();
        submission.StatusBadge = "Rejected";
        submission.CurrentPhase = "Rejected";
        submission.RequiresApproval = false;
        submission.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(submission);
    }

    // PATCH update category and urgency (edit flow)
    [HttpPatch("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateSubmissionRequest request)
    {
        var submission = await _db.Submissions.FindAsync(id);
        if (submission == null) return NotFound();
        if (request.Category != null) submission.Category = request.Category;
        if (request.Urgency != null) submission.Urgency = request.Urgency;
        submission.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(submission);
    }
}

// Request models
public record CreateSubmissionRequest(
    string TenantName,
    string UnitLabel,
    string PropertyId,
    string RawText
);

public record UpdateSubmissionRequest(
    string? Category,
    string? Urgency
);
