using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartMaintenance.Api.Data;

namespace SmartMaintenance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PredictionsController : ControllerBase
{
    private readonly AmrDbContext _db;
    public PredictionsController(AmrDbContext db) { _db = db; }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var predictions = await _db.Predictions
            .OrderByDescending(p => p.RiskScore)
            .ToListAsync();
        return Ok(predictions);
    }
}
