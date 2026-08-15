using Gestix.Api.Data;
using Gestix.Api.Models;
using Gestix.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InventoryController : ControllerBase
    {
        private readonly GestixDbContext _context;

        public InventoryController(GestixDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? category, [FromQuery] bool? lowStock)
        {
            var query = _context.Products.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(p =>
                    p.Name.ToLower().Contains(term) ||
                    p.Sku.ToLower().Contains(term) ||
                    p.Category.ToLower().Contains(term) ||
                    p.Description.ToLower().Contains(term));
            }

            if (!string.IsNullOrWhiteSpace(category) && category != "Todos")
            {
                query = query.Where(p => p.Category == category);
            }

            if (lowStock.HasValue && lowStock.Value)
            {
                query = query.Where(p => p.Stock <= p.MinStockAlert);
            }

            var products = await query.OrderByDescending(p => p.Id).ToListAsync();
            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound(new { message = "Producto no encontrado." });
            return Ok(product);
        }

        [HttpGet("generate-sku")]
        public async Task<IActionResult> GenerateSku([FromQuery] string category, [FromQuery] string name)
        {
            int totalProducts = await _context.Products.CountAsync() + 1;
            string sku = SkuGeneratorService.GenerateSku(category, name, totalProducts);

            // Asegurar que el SKU generado sea verdaderamente único
            while (await _context.Products.AnyAsync(p => p.Sku == sku))
            {
                totalProducts++;
                sku = SkuGeneratorService.GenerateSku(category, name, totalProducts);
            }

            return Ok(new { sku });
        }

        public class CreateProductDto
        {
            public string? Sku { get; set; }
            public string Name { get; set; } = string.Empty;
            public string Category { get; set; } = string.Empty;
            public string Description { get; set; } = string.Empty;
            public decimal CostPrice { get; set; }
            public decimal SalePrice { get; set; }
            public int Stock { get; set; }
            public int MinStockAlert { get; set; } = 3;
            public string Location { get; set; } = "Estante A1";
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateProductDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
            {
                return BadRequest(new { message = "El nombre del producto es requerido." });
            }

            // VALIDACIÓN ANTI-DUPLICADOS POR NOMBRE
            var duplicateName = await _context.Products
                .AnyAsync(p => p.Name.ToLower().Trim() == dto.Name.ToLower().Trim());
            if (duplicateName)
            {
                return BadRequest(new { message = $"Ya existe un producto registrado con el nombre '{dto.Name}'. Por favor use otro nombre o ajuste el stock del producto existente." });
            }

            // Asignación de SKU automático si viene vacío o null
            string finalSku = dto.Sku?.Trim() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(finalSku))
            {
                int count = await _context.Products.CountAsync() + 1;
                finalSku = SkuGeneratorService.GenerateSku(dto.Category, dto.Name, count);
            }

            // VALIDACIÓN ANTI-DUPLICADOS POR SKU
            var duplicateSku = await _context.Products
                .AnyAsync(p => p.Sku.ToLower() == finalSku.ToLower());
            if (duplicateSku)
            {
                return BadRequest(new { message = $"El código SKU '{finalSku}' ya está asignado a otro producto." });
            }

            var product = new Product
            {
                Sku = finalSku,
                Name = dto.Name.Trim(),
                Category = string.IsNullOrWhiteSpace(dto.Category) ? "General" : dto.Category.Trim(),
                Description = dto.Description.Trim(),
                CostPrice = dto.CostPrice,
                SalePrice = dto.SalePrice,
                Stock = dto.Stock,
                MinStockAlert = dto.MinStockAlert > 0 ? dto.MinStockAlert : 3,
                Location = string.IsNullOrWhiteSpace(dto.Location) ? "Almacén Central" : dto.Location.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            // Log de Stock Inicial
            if (product.Stock > 0)
            {
                _context.StockAdjustmentLogs.Add(new StockAdjustmentLog
                {
                    ProductId = product.Id,
                    QuantityChange = product.Stock,
                    PreviousStock = 0,
                    NewStock = product.Stock,
                    Reason = "Inventario Inicial",
                    ChangedBy = "Sistema",
                    Timestamp = DateTime.UtcNow
                });
                await _context.SaveChangesAsync();
            }

            return Ok(product);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateProductDto dto)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound(new { message = "Producto no encontrado." });

            // Validación anti-duplicados (excepto el mismo registro)
            var duplicateName = await _context.Products
                .AnyAsync(p => p.Id != id && p.Name.ToLower().Trim() == dto.Name.ToLower().Trim());
            if (duplicateName)
            {
                return BadRequest(new { message = $"Ya existe otro producto con el nombre '{dto.Name}'." });
            }

            if (!string.IsNullOrWhiteSpace(dto.Sku) && dto.Sku != product.Sku)
            {
                var duplicateSku = await _context.Products
                    .AnyAsync(p => p.Id != id && p.Sku.ToLower() == dto.Sku.ToLower());
                if (duplicateSku)
                {
                    return BadRequest(new { message = $"El SKU '{dto.Sku}' ya está en uso por otro producto." });
                }
                product.Sku = dto.Sku;
            }

            product.Name = dto.Name.Trim();
            product.Category = dto.Category.Trim();
            product.Description = dto.Description.Trim();
            product.CostPrice = dto.CostPrice;
            product.SalePrice = dto.SalePrice;
            product.MinStockAlert = dto.MinStockAlert;
            product.Location = dto.Location.Trim();
            product.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(product);
        }

        public class StockAdjustmentDto
        {
            public int QuantityChange { get; set; } // Puede ser positivo (agregar) o negativo (quitar)
            public string Reason { get; set; } = "Ajuste manual";
            public string ChangedBy { get; set; } = "Usuario";
        }

        [HttpPost("{id}/adjust-stock")]
        public async Task<IActionResult> AdjustStock(int id, [FromBody] StockAdjustmentDto dto)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound(new { message = "Producto no encontrado." });

            int prevStock = product.Stock;
            int newStock = prevStock + dto.QuantityChange;

            if (newStock < 0)
            {
                return BadRequest(new { message = $"No se puede reducir {Math.Abs(dto.QuantityChange)} unidades. El stock actual disponible es de solo {prevStock} unidades." });
            }

            product.Stock = newStock;
            product.UpdatedAt = DateTime.UtcNow;

            var log = new StockAdjustmentLog
            {
                ProductId = product.Id,
                QuantityChange = dto.QuantityChange,
                PreviousStock = prevStock,
                NewStock = newStock,
                Reason = string.IsNullOrWhiteSpace(dto.Reason) ? "Ajuste de inventario" : dto.Reason,
                ChangedBy = dto.ChangedBy,
                Timestamp = DateTime.UtcNow
            };

            _context.StockAdjustmentLogs.Add(log);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Stock actualizado correctamente.",
                product,
                log
            });
        }

        [HttpGet("{id}/logs")]
        public async Task<IActionResult> GetProductLogs(int id)
        {
            var logs = await _context.StockAdjustmentLogs
                .Where(l => l.ProductId == id)
                .OrderByDescending(l => l.Timestamp)
                .ToListAsync();

            return Ok(logs);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound(new { message = "Producto no encontrado." });

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Producto eliminado exitosamente del inventario." });
        }
    }
}
