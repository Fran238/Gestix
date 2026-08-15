using Gestix.Api.Data;
using Gestix.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QuotationsController : ControllerBase
    {
        private readonly GestixDbContext _context;

        public QuotationsController(GestixDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? status)
        {
            var query = _context.Quotations
                .Include(q => q.Client)
                .Include(q => q.Items)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(status) && status != "Todos")
            {
                query = query.Where(q => q.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(q =>
                    q.QuotationNumber.ToLower().Contains(term) ||
                    q.Title.ToLower().Contains(term) ||
                    (q.Client != null && q.Client.FullName.ToLower().Contains(term)));
            }

            var quotations = await query.OrderByDescending(q => q.Id).ToListAsync();
            return Ok(quotations);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var quotation = await _context.Quotations
                .Include(q => q.Client)
                .Include(q => q.Items)
                .Include(q => q.WorkOrder)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quotation == null) return NotFound(new { message = "Cotización no encontrada." });
            return Ok(quotation);
        }

        public class CreateQuotationDto
        {
            public int? ClientId { get; set; }
            public string? ClientName { get; set; }
            public string? ClientPhone { get; set; }
            public string Title { get; set; } = string.Empty;
            public string Notes { get; set; } = string.Empty;
            public decimal TaxRate { get; set; } = 0;
            public List<QuotationItem> Items { get; set; } = new();
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateQuotationDto dto)
        {
            int clientId = dto.ClientId ?? 0;
            if (clientId <= 0 && !string.IsNullOrWhiteSpace(dto.ClientName))
            {
                var existingClient = await _context.Clients.FirstOrDefaultAsync(c => c.FullName.ToLower() == dto.ClientName.Trim().ToLower());
                if (existingClient != null)
                {
                    clientId = existingClient.Id;
                }
                else
                {
                    var newClient = new Client
                    {
                        FullName = dto.ClientName.Trim(),
                        Phone = dto.ClientPhone?.Trim() ?? string.Empty,
                        CreatedAt = DateTime.UtcNow
                    };
                    _context.Clients.Add(newClient);
                    await _context.SaveChangesAsync();
                    clientId = newClient.Id;
                }
            }

            if (clientId <= 0)
            {
                return BadRequest(new { message = "Debe ingresar el nombre del cliente." });
            }

            int count = await _context.Quotations.CountAsync() + 1;
            var quotation = new Quotation
            {
                QuotationNumber = $"GSTX-COT-{count:D4}",
                ClientId = clientId,
                Title = dto.Title,
                Notes = dto.Notes,
                TaxRate = dto.TaxRate,
                Status = "Pendiente",
                CreatedAt = DateTime.UtcNow,
                ValidUntil = DateTime.UtcNow.AddDays(15),
                Items = dto.Items
            };

            decimal subtotal = 0;
            foreach (var item in quotation.Items)
            {
                item.Subtotal = item.Quantity * item.UnitPrice;
                subtotal += item.Subtotal;
            }

            quotation.Subtotal = subtotal;
            quotation.TaxAmount = Math.Round(subtotal * (quotation.TaxRate / 100m), 2);
            quotation.Total = quotation.Subtotal + quotation.TaxAmount;

            _context.Quotations.Add(quotation);
            await _context.SaveChangesAsync();

            var created = await _context.Quotations
                .Include(q => q.Client)
                .Include(q => q.Items)
                .FirstOrDefaultAsync(q => q.Id == quotation.Id);

            return Ok(created);
        }

        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
        {
            var quotation = await _context.Quotations.FindAsync(id);
            if (quotation == null) return NotFound(new { message = "Cotización no encontrada." });

            quotation.Status = status;
            await _context.SaveChangesAsync();
            return Ok(quotation);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var quotation = await _context.Quotations.FindAsync(id);
            if (quotation == null) return NotFound(new { message = "Cotización no encontrada." });

            _context.Quotations.Remove(quotation);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Cotización eliminada correctamente." });
        }
    }
}
