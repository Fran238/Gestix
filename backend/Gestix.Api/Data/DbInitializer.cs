using Gestix.Api.Models;
using Gestix.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(GestixDbContext context)
        {
            await context.Database.EnsureCreatedAsync();

            // Usuario Admin único inicial (admin / 1234)
            var adminUser = await context.Users.FirstOrDefaultAsync(u => u.Email == "admin" || u.Email == "admin@gestix.com");
            if (adminUser == null)
            {
                var admin = new User
                {
                    FullName = "Administrador",
                    Email = "admin",
                    PasswordHash = SkuGeneratorService.HashPassword("1234"),
                    Role = "Admin",
                    IsActive = true,
                    CanManageInventory = true,
                    CanAdjustStock = true,
                    CanManageWorkOrders = true,
                    CanManageQuotations = true,
                    CanManageInvoices = true,
                    CanManageClients = true,
                    CanManageUsers = true,
                    CreatedAt = DateTime.UtcNow
                };

                context.Users.Add(admin);
                await context.SaveChangesAsync();
            }
            else
            {
                adminUser.Email = "admin";
                adminUser.PasswordHash = SkuGeneratorService.HashPassword("1234");
                await context.SaveChangesAsync();
            }
        }
    }
}
