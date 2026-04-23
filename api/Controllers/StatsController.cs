using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartMaintenance.Api.Data;

namespace SmartMaintenance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StatsController : ControllerBase
{
    private readonly AmrDbContext _db;
    public StatsController(AmrDbContext db) { _db = db; }

    [HttpGet]
    public async Task<IActionResult> GetStats()
    {
        var pendingCount = await _db.Submissions
            .CountAsync(s => s.StatusBadge == "Pending Review");
        var approvedToday = await _db.Submissions
            .CountAsync(s => s.StatusBadge == "Approved"
                && s.ApprovedAt >= DateTime.UtcNow.AddDays(-1));
        var predictedRisks = await _db.Predictions
            .CountAsync(p => p.RiskLevel == "HIGH" || p.RiskLevel == "CRITICAL");
        var needsAttention = await _db.Submissions
            .CountAsync(s => s.StatusBadge == "Needs Attention");
        var avgConfidence = await _db.Submissions
            .Where(s => s.Confidence > 0)
            .AverageAsync(s => (double?)s.Confidence) ?? 0;

        return Ok(new
        {
            pendingCount,
            approvedToday,
            predictedRisks,
            needsAttention,
            avgConfidence = Math.Round(avgConfidence * 100, 1)
        });
    }
}
