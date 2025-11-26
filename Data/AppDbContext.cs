using Microsoft.EntityFrameworkCore;

namespace WebCrudApp.Data
{
    public class AppDbContext:DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {

        }
        public DbSet<WebCrudApp.Models.Student> Students { get; set; }
        public DbSet<WebCrudApp.Models.Teacher> Teachers { get; set; }
    }

}
