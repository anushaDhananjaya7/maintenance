using Microsoft.EntityFrameworkCore;
using SmartMaintenance.Api.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AmrDbContext>(opt =>
    opt.UseSqlite(builder.Configuration.GetConnectionString("Default")
        ?? "Data Source=amr.db"));

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "Smart Maintenance API", Version = "v1" });
});

builder.Services.AddCors(opt =>
{
    opt.AddPolicy("Angular", p => p
        .AllowAnyOrigin()
        .AllowAnyHeader()
        .AllowAnyMethod());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AmrDbContext>();
    await DbInitializer.InitializeAsync(db);
}

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("Angular");
app.UseAuthorization();
app.MapControllers();

app.Run();
