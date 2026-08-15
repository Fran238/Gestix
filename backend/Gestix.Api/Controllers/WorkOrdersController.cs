using Gestix.Api.Data;
using Gestix.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class WorkOrdersController : ControllerBase
    {
        private readonly GestixDbContext _context;

        public WorkOrdersController(GestixDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] string? search)
        {
            var query = _context.WorkOrders
                .Include(w => w.Client)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(status) && status != "Todos")
            {
                query = query.Where(w => w.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(w =>
                    w.OrderNumber.ToLower().Contains(term) ||
                    w.Brand.ToLower().Contains(term) ||
                    w.Model.ToLower().Contains(term) ||
                    w.SerialNumber.ToLower().Contains(term) ||
                    (w.Client != null && w.Client.FullName.ToLower().Contains(term)));
            }

            var list = await query.OrderByDescending(w => w.Id).ToListAsync();
            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var order = await _context.WorkOrders
                .Include(w => w.Client)
                .FirstOrDefaultAsync(w => w.Id == id);

            if (order == null) return NotFound(new { message = "Orden de servicio no encontrada." });
            return Ok(order);
        }

        public class CreateWorkOrderDto
        {
            public int? ClientId { get; set; }
            public string? ClientName { get; set; }
            public string? ClientPhone { get; set; }
            public string DeviceType { get; set; } = "Laptop";
            public string Brand { get; set; } = string.Empty;
            public string Model { get; set; } = string.Empty;
            public string SerialNumber { get; set; } = string.Empty;
            public string Passcode { get; set; } = string.Empty;
            public string AccessoriesReceived { get; set; } = string.Empty;
            public string ReportedIssue { get; set; } = string.Empty;
            public string Priority { get; set; } = "Normal";
            public decimal FinalCost { get; set; }
            public decimal AdvancePayment { get; set; }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateWorkOrderDto dto)
        {
            int clientId = dto.ClientId ?? 0;

            // Si se escribió un nombre rápido de cliente, crearlo o asociarlo automáticamente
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
                return BadRequest(new { message = "Por favor ingrese el nombre del cliente." });
            }

            int count = await _context.WorkOrders.CountAsync() + 1;
            var order = new WorkOrder
            {
                OrderNumber = $"GSTX-OST-{count:D4}",
                ClientId = clientId,
                DeviceType = dto.DeviceType,
                Brand = dto.Brand?.Trim() ?? "",
                Model = dto.Model?.Trim() ?? "",
                SerialNumber = dto.SerialNumber?.Trim() ?? "",
                Passcode = dto.Passcode?.Trim() ?? "",
                AccessoriesReceived = dto.AccessoriesReceived?.Trim() ?? "",
                ReportedIssue = dto.ReportedIssue?.Trim() ?? "",
                Priority = dto.Priority,
                FinalCost = dto.FinalCost,
                AdvancePayment = dto.AdvancePayment,
                Status = "Recibido",
                EntryDate = DateTime.UtcNow
            };

            _context.WorkOrders.Add(order);
            await _context.SaveChangesAsync();

            var created = await _context.WorkOrders
                .Include(w => w.Client)
                .FirstOrDefaultAsync(w => w.Id == order.Id);

            return Ok(created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] WorkOrder updated)
        {
            var order = await _context.WorkOrders.FindAsync(id);
            if (order == null) return NotFound(new { message = "Orden no encontrada." });

            order.DeviceType = updated.DeviceType;
            order.Brand = updated.Brand;
            order.Model = updated.Model;
            order.SerialNumber = updated.SerialNumber;
            order.Passcode = updated.Passcode;
            order.AccessoriesReceived = updated.AccessoriesReceived;
            order.ReportedIssue = updated.ReportedIssue;
            order.TechnicalDiagnosis = updated.TechnicalDiagnosis;
            order.SolutionDetails = updated.SolutionDetails;
            order.Status = updated.Status;
            order.Priority = updated.Priority;
            order.AssignedTechnician = updated.AssignedTechnician;
            order.FinalCost = updated.FinalCost;
            order.AdvancePayment = updated.AdvancePayment;
            order.PromisedDate = updated.PromisedDate;

            if (updated.Status == "Listo" && order.CompletionDate == null)
            {
                order.CompletionDate = DateTime.UtcNow;
            }
            else if (updated.Status == "Entregado" && order.DeliveryDate == null)
            {
                order.DeliveryDate = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return Ok(order);
        }

        [HttpPatch("{id}/status")]
        public async Task<IActionResult> ChangeStatus(int id, [FromBody] string newStatus)
        {
            var order = await _context.WorkOrders.FindAsync(id);
            if (order == null) return NotFound(new { message = "Orden no encontrada." });

            order.Status = newStatus;
            if (newStatus == "Listo") order.CompletionDate = DateTime.UtcNow;
            if (newStatus == "Entregado") order.DeliveryDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(order);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var order = await _context.WorkOrders.FindAsync(id);
            if (order == null) return NotFound(new { message = "Orden no encontrada." });

            _context.WorkOrders.Remove(order);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Orden de servicio eliminada correctamente." });
        }
    }
}
