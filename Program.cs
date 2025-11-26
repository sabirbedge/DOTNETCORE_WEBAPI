using Microsoft.EntityFrameworkCore;
using WebCrudApp.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddMvc();//must be addded
// Inside Program.cs (for .NET 6/7/8)
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // This line tells the serializer to use the C# property names (PascalCase)
        // instead of converting them to camelCase.
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
    });
// Add DbContext It must be before building app
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Before app.Build();

builder.Services.AddCors(options =>
{
    options.AddPolicy(name: "ReactAppPolicy",
                      builder =>
                      {
                          builder.WithOrigins("http://localhost:3000", // The React development server URL
                                              "https://localhost:3000") // Include HTTPS if React uses it
                                 .AllowAnyHeader()
                                 .AllowAnyMethod();
                      });
});

//Buld App
var app = builder.Build();

app.UseCors("ReactAppPolicy"); // Apply the policy here

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
