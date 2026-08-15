using Gestix.Api.Data;
using Gestix.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ClientsController : ControllerBase
    {
        private readonly GestixDbContext _context;

        public ClientsController(GestixDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search)
        {
            var query = _context.Clients.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(c =>
                    c.FullName.ToLower().Contains(term) ||
                    c.Phone.ToLower().Contains(term) ||
                    c.Email.ToLower().Contains(term) ||
                    c.Identification.ToLower().Contains(term));
            }

            var clients = await query.OrderByDescending(c => c.Id).ToListAsync();
            return Ok(clients);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var client = await _context.Clients.FindAsync(id);
            if (client == null) return NotFound(new { message = "Cliente no encontrado." });

            var orders = await _context.WorkOrders
                .Where(w => w.ClientId == id)
                .OrderByDescending(w => w.EntryDate)
                .ToListAsync();

            var quotations = await _context.Quotations
                .Where(q => q.ClientId == id)
                .OrderByDescending(q => q.CreatedAt)
                .ToListAsync();

            var invoices = await _context.Invoices
                .Where(i => i.ClientId == id)
                .OrderByDescending(i => i.IssuedAt)
                .ToListAsync();

            return Ok(new
            {
                client,
                orders,
                quotations,
                invoices
            });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Client client)
        {
            if (string.IsNullOrWhiteSpace(client.FullName))
            {
                return BadRequest(new { message = "El nombre del cliente es obligatorio." });
            }

            client.CreatedAt = DateTime.UtcNow;
            _context.Clients.Add(client);
            await _context.SaveChangesAsync();

            return Ok(client);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Client updated)
        {
            var client = await _context.Clients.FindAsync(id);
            if (client == null) return NotFound(new { message = "Cliente no encontrado." });

            client.FullName = updated.FullName.Trim();
            client.Phone = updated.Phone?.Trim() ?? string.Empty;
            client.Email = updated.Email?.Trim() ?? string.Empty;
            client.Identification = updated.Identification?.Trim() ?? string.Empty;
            client.Address = updated.Address?.Trim() ?? string.Empty;
            client.Notes = updated.Notes?.Trim() ?? string.Empty;

            await _context.SaveChangesAsync();
            return Ok(client);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var client = await _context.Clients.FindAsync(id);
            if (client == null) return NotFound(new { message = "Cliente no encontrado." });

            bool hasOrders = await _context.WorkOrders.AnyAsync(w => w.ClientId == id);
            if (hasOrders)
            {
                return BadRequest(new { message = "No se puede eliminar un cliente con órdenes de reparación registradas en el sistema." });
            }

            _context.Clients.Remove(client);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Cliente eliminado correctamente." });
        }
    }
}
