using SmartMaintenance.Api.Models;

namespace SmartMaintenance.Api.Data;

public static class DbInitializer
{
    private static readonly Random Rng = new(42);

    public static async Task InitializeAsync(AmrDbContext db)
    {
        await db.Database.EnsureCreatedAsync();

        if (!db.Agreements.Any()) { db.Agreements.AddRange(SeedAgreements()); await db.SaveChangesAsync(); }
        if (!db.Vendors.Any()) { db.Vendors.AddRange(SeedVendors()); await db.SaveChangesAsync(); }
        if (!db.Predictions.Any()) { db.Predictions.AddRange(SeedPredictions()); await db.SaveChangesAsync(); }
        if (!db.Submissions.Any()) { db.Submissions.AddRange(SeedSubmissions()); await db.SaveChangesAsync(); }
    }

    private static List<PredictionCache> SeedPredictions()
    {
        var assetTypes = new[] { "HVAC", "Water Heater", "Refrigerator", "Furnace", "Toilet", "Disposal", "Dishwasher" };
        var models = new[] { "Carrier 24ACC636", "Trane XR16", "Rheem XE50", "Kohler K-3999", "Lennox EL296V", "A.O. Smith GCV-50", "Carrier 59TN6" };
        var properties = new[] { "Sunset Apartments", "Maple Gardens", "Riverside Complex", "Oakwood Estates", "Pine Ridge", "Harbor Heights" };
        var levels = Enumerable.Repeat("CRITICAL", 20).Concat(Enumerable.Repeat("HIGH", 25)).Concat(Enumerable.Repeat("MEDIUM", 30)).Concat(Enumerable.Repeat("LOW", 25)).OrderBy(_ => Rng.Next()).ToArray();
        var reasons = new Dictionary<string, string>
        {
            ["CRITICAL"] = "Warranty expired · 3+ calls in 90 days · Prior emergency",
            ["HIGH"] = "Warranty expiring within 60 days · 2 recent service calls",
            ["MEDIUM"] = "Scheduled maintenance overdue · 1 service call in 90 days",
            ["LOW"] = "Active warranty · No recent issues"
        };

        return Enumerable.Range(0, 100).Select(i =>
        {
            var level = levels[i];
            var score = level switch { "CRITICAL" => Rng.Next(85, 100), "HIGH" => Rng.Next(65, 85), "MEDIUM" => Rng.Next(40, 65), _ => Rng.Next(10, 40) };
            var prop = properties[i % properties.Length];
            return new PredictionCache
            {
                AssetId = $"AST-{1000 + i}",
                UnitId = $"UNT-{100 + i}",
                PropertyId = $"PROP-{(i % 6) + 1:D3}",
                AssetType = assetTypes[Rng.Next(assetTypes.Length)],
                AssetMakeModel = models[Rng.Next(models.Length)],
                UnitLabel = $"Unit {Rng.Next(1, 40)}{(char)('A' + Rng.Next(4))} · {prop}",
                RiskScore = score,
                RiskLevel = level,
                RiskReasons = reasons[level],
                LastCalculated = DateTime.UtcNow.AddHours(-Rng.Next(1, 72))
            };
        }).ToList();
    }

    private static List<SubmissionState> SeedSubmissions()
    {
        var clearTexts = new[]
        {
            "Kitchen sink leaking under the cabinet, water dripping constantly.",
            "Bathroom toilet won't stop running after flushing.",
            "Dishwasher not draining after cycle completes.",
            "Front door lock sticking, hard to turn the key.",
            "Garbage disposal stopped working, makes humming sound.",
            "Bedroom window won't close all the way.",
            "Kitchen faucet has low water pressure on hot side.",
            "Ceiling fan in bedroom wobbles on high speed.",
            "Closet door came off the tracks again.",
            "Bathroom exhaust fan making loud grinding noise."
        };
        var messyTexts = new[]
        {
            "the heaty thing stopped working and its really cold in here idk what happened",
            "something is wrong with the water its making weird noises",
            "my AC is blowing hot air I think its not cooling anymore",
            "refrigerator making loud buzzing sound kind of scary",
            "washing machine shaking really bad loud thumping",
            "outlet in living room not working cant plug anything in",
            "water stain on bedroom ceiling getting bigger everyday",
            "furnace click click click sound wont start up",
            "dryer takes forever never done in one cycle",
            "smoke alarm keeps beeping every few minutes"
        };
        var urgencyTexts = new[]
        {
            "I smell gas coming from the kitchen stove area",
            "sparks coming from the outlet in the bedroom",
            "ceiling starting to collapse in bathroom from water",
            "smoke alarm going off for an hour smell smoke",
            "pipe burst in kitchen water everywhere flooding",
            "no heat at all its freezing outside and inside",
            "electrical panel making buzzing crackling sounds",
            "water pouring through the ceiling from upstairs",
            "carbon monoxide alarm going off we feel sick",
            "front door lock broken cannot lock apartment"
        };

        var tenantFirstNames = new[] { "Sarah", "Mike", "James", "Emily", "David", "Jennifer", "Robert", "Lisa", "Chris", "Amanda", "Brian", "Rachel", "Kevin", "Nicole", "Tony" };
        var tenantLastNames = new[] { "Johnson", "Torres", "Chen", "Martinez", "Okafor", "Nguyen", "Williams", "Rodriguez", "Thompson", "Patel" };
        var properties = new[] { "Sunset Apartments", "Maple Gardens", "Riverside Complex", "Oakwood Estates", "Pine Ridge", "Harbor Heights" };
        var categories = new[] { "Plumbing", "HVAC", "Electrical", "Appliance", "General" };
        var urgencies = new[] { "LOW", "MEDIUM", "HIGH", "EMERGENCY" };
        var phases = new[] { "Submitted", "Reviewing", "Approved", "Dispatched", "Completed" };
        var badges = new[] { "Pending Review", "Pending Review", "Pending Review", "Approved", "Dispatched" };

        return Enumerable.Range(0, 100).Select(i =>
        {
            var roll = Rng.Next(100);
            string rawText;
            string badge;
            string urgency;
            double confidence;

            if (roll < 50) { rawText = clearTexts[Rng.Next(clearTexts.Length)]; badge = "Pending Review"; confidence = 0.80 + Rng.NextDouble() * 0.18; urgency = urgencies[Rng.Next(3)]; }
            else if (roll < 75) { rawText = messyTexts[Rng.Next(messyTexts.Length)]; badge = "Pending Review"; confidence = 0.55 + Rng.NextDouble() * 0.30; urgency = urgencies[Rng.Next(3)]; }
            else if (roll < 90) { rawText = urgencyTexts[Rng.Next(urgencyTexts.Length)]; badge = "Needs Attention"; confidence = 0.90 + Rng.NextDouble() * 0.09; urgency = "EMERGENCY"; }
            else { rawText = clearTexts[Rng.Next(clearTexts.Length)]; badge = i % 2 == 0 ? "Approved" : "Dispatched"; confidence = 0.85 + Rng.NextDouble() * 0.14; urgency = urgencies[Rng.Next(3)]; }

            var phaseIndex = badge == "Approved" ? 3 : badge == "Dispatched" ? 4 : badge == "Needs Attention" ? 1 : Rng.Next(2);
            var first = tenantFirstNames[Rng.Next(tenantFirstNames.Length)];
            var last = tenantLastNames[Rng.Next(tenantLastNames.Length)];
            var prop = properties[i % properties.Length];
            var cost = (decimal)(100 + Rng.NextDouble() * 900);

            return new SubmissionState
            {
                SubmissionId = $"SUB-{2000 + i}",
                TenantName = $"{first} {last}",
                UnitLabel = $"Unit {Rng.Next(1, 40)}{(char)('A' + Rng.Next(4))} · {prop}",
                PropertyId = $"PROP-{(i % 6) + 1:D3}",
                RawText = rawText,
                CurrentPhase = phases[phaseIndex],
                StatusBadge = badge,
                Category = categories[Rng.Next(categories.Length)],
                Urgency = urgency,
                Confidence = Math.Round(confidence, 2),
                AiSummary = $"Orion AI detected {categories[Rng.Next(categories.Length)].ToLower()} issue requiring {urgency.ToLower()} attention.",
                PredictionConfirmed = Rng.Next(100) < 20,
                EstimatedCost = Math.Round(cost, 2),
                AssignedVendorName = badge == "Dispatched" ? $"ACE Services #{Rng.Next(1, 20)}" : null,
                VpiScore = badge == "Dispatched" ? Rng.Next(70, 99) : null,
                RequiresApproval = badge == "Pending Review" || badge == "Needs Attention",
                ApprovedAt = badge == "Approved" || badge == "Dispatched" ? DateTime.UtcNow.AddHours(-Rng.Next(1, 48)) : null,
                CreatedAt = DateTime.UtcNow.AddHours(-Rng.Next(1, 240)),
                UpdatedAt = DateTime.UtcNow.AddHours(-Rng.Next(0, 24))
            };
        }).ToList();
    }

    private static List<VendorPerformanceIndex> SeedVendors()
    {
        var names = new[] { "ACE Plumbing Solutions", "Reliable HVAC Co", "QuickFix Electrical", "Premier Property Services", "City Maintenance Group", "Elite Home Repair", "Diamond Plumbing", "Arctic Air HVAC", "Bolt Electric", "Cornerstone Contractors", "Swift Services LLC", "Pro-Tech Maintenance", "Allstar Plumbing", "Precision HVAC", "Current Electrical", "Hometown Handyman", "Metro Property Services", "Superior Mechanical", "Flash Response Repairs", "Skyline Services" };
        var trades = new[] { "Plumbing", "HVAC", "Electrical", "General", "Plumbing,HVAC" };
        var zones = new[] { "North", "South", "East", "West", "Central" };
        var buckets = Enumerable.Repeat("ELITE", 15).Concat(Enumerable.Repeat("STRONG", 25)).Concat(Enumerable.Repeat("AVERAGE", 35)).Concat(Enumerable.Repeat("WEAK", 15)).Concat(Enumerable.Repeat("POOR", 10)).OrderBy(_ => Rng.Next()).ToArray();

        return Enumerable.Range(0, 100).Select(i =>
        {
            var bucket = buckets[i];
            var vpi = bucket switch { "ELITE" => Rng.Next(90, 100), "STRONG" => Rng.Next(75, 90), "AVERAGE" => Rng.Next(55, 75), "WEAK" => Rng.Next(35, 55), _ => Rng.Next(10, 35) };
            var baseName = names[i % names.Length];
            var suffix = i < names.Length ? "" : $" #{i / names.Length + 1}";
            return new VendorPerformanceIndex
            {
                VendorId = $"VEN-{100 + i}",
                VendorName = $"{baseName}{suffix}",
                Trades = trades[Rng.Next(trades.Length)],
                GeoZone = zones[Rng.Next(zones.Length)],
                IsLicensed = Rng.Next(100) < 85,
                VpiScore = vpi,
                FirstTripRate = vpi - Rng.Next(0, 10),
                SentimentScore = vpi - Rng.Next(0, 8),
                AverageCost = Math.Round((decimal)(150 + Rng.NextDouble() * 850), 2),
                JobsCompleted = bucket switch { "ELITE" => Rng.Next(120, 400), "STRONG" => Rng.Next(60, 180), "AVERAGE" => Rng.Next(20, 90), _ => Rng.Next(5, 40) },
                LastUpdated = DateTime.UtcNow.AddDays(-Rng.Next(0, 14))
            };
        }).ToList();
    }

    private static List<ManagementAgreementCache> SeedAgreements()
    {
        var prefixes = new[] { "Sunset", "Maple", "Riverside", "Oakwood", "Pine Ridge", "Harbor", "Cedar", "Willow", "Birchwood", "Elmhurst" };
        var suffixes = new[] { "Apartments", "Gardens", "Complex", "Estates", "Commons", "Heights" };
        var owners = new[] { "Tony D'Angelo", "Maria Rodriguez", "David Chen", "Susan Patel", "Robert Williams", "Jennifer Johnson", "Michael Brown", "Patricia Davis" };
        var priorities = new[] { "COST", "SPEED", "SATISFACTION", "SATISFACTION" };

        return Enumerable.Range(0, 100).Select(i => new ManagementAgreementCache
        {
            PropertyId = $"PROP-{1000 + i:D4}",
            PropertyName = $"{prefixes[i % prefixes.Length]} {suffixes[Rng.Next(suffixes.Length)]} #{i + 1}",
            OwnerName = owners[Rng.Next(owners.Length)],
            FeePercentage = Math.Round((decimal)(0.05 + Rng.NextDouble() * 0.10), 4),
            FeeCap = Rng.Next(100) < 40 ? Math.Round((decimal)(200 + Rng.NextDouble() * 800), 2) : null,
            RoutingPriority = priorities[Rng.Next(priorities.Length)],
            IsActive = Rng.Next(100) < 95
        }).ToList();
    }
}
