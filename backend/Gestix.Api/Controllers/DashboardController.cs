using Gestix.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly GestixDbContext _context;

        public DashboardController(GestixDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            // Métricas de Inventario
            int totalProducts = await _context.Products.CountAsync();
            int lowStockProducts = await _context.Products.CountAsync(p => p.Stock <= p.MinStockAlert);
            int outOfStockProducts = await _context.Products.CountAsync(p => p.Stock == 0);
            
            // Traer a memoria para suma en SQLite
            var productsForSum = await _context.Products.Select(p => new { p.Stock, p.SalePrice }).ToListAsync();
            decimal totalInventoryValue = productsForSum.Sum(p => p.Stock * p.SalePrice);

            // Métricas de Órdenes de Recepción
            int totalOrders = await _context.WorkOrders.CountAsync();
            int activeOrders = await _context.WorkOrders.CountAsync(w => w.Status != "Entregado" && w.Status != "Cancelado");
            int pendingDiagnosis = await _context.WorkOrders.CountAsync(w => w.Status == "Recibido" || w.Status == "Diagnostico");
            int inRepair = await _context.WorkOrders.CountAsync(w => w.Status == "EnReparacion");
            int readyForDelivery = await _context.WorkOrders.CountAsync(w => w.Status == "Listo");

            // Métricas Financieras
            var invoices = await _context.Invoices.Select(i => new { i.Total, i.AmountPaid, i.PaymentStatus }).ToListAsync();
            decimal totalBilled = invoices.Where(i => i.PaymentStatus == "Pagado").Sum(i => i.Total);
            decimal pendingToCollect = invoices.Where(i => i.PaymentStatus != "Pagado").Sum(i => i.Total - i.AmountPaid);

            int totalClients = await _context.Clients.CountAsync();
            int pendingQuotations = await _context.Quotations.CountAsync(q => q.Status == "Pendiente");

            // Actividad Reciente
            var recentOrders = await _context.WorkOrders
                .Include(w => w.Client)
                .OrderByDescending(w => w.EntryDate)
                .Take(5)
                .Select(w => new
                {
                    w.Id,
                    w.OrderNumber,
                    ClientName = w.Client != null ? w.Client.FullName : "Cliente General",
                    w.DeviceType,
                    w.Brand,
                    w.Model,
                    w.Status,
                    w.Priority,
                    w.EntryDate
                })
                .ToListAsync();

            var criticalStock = await _context.Products
                .Where(p => p.Stock <= p.MinStockAlert)
                .OrderBy(p => p.Stock)
                .Take(5)
                .Select(p => new
                {
                    p.Id,
                    p.Sku,
                    p.Name,
                    p.Stock,
                    p.MinStockAlert,
                    p.Category
                })
                .ToListAsync();

            return Ok(new
            {
                kpis = new
                {
                    totalProducts,
                    lowStockProducts,
                    outOfStockProducts,
                    totalInventoryValue,
                    totalOrders,
                    activeOrders,
                    pendingDiagnosis,
                    inRepair,
                    readyForDelivery,
                    totalBilled,
                    pendingToCollect,
                    totalClients,
                    pendingQuotations
                },
                recentOrders,
                criticalStock
            });
        }
    }
}
