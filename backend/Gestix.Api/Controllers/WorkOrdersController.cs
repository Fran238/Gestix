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

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] WorkOrder order)
        {
            if (order.ClientId <= 0)
            {
                return BadRequest(new { message = "Debe asignar un cliente para la orden." });
            }

            int count = await _context.WorkOrders.CountAsync() + 1;
            order.OrderNumber = $"GSTX-OST-{count:D4}";
            order.EntryDate = DateTime.UtcNow;

            if (string.IsNullOrWhiteSpace(order.Status))
            {
                order.Status = "Recibido";
            }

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
            order.EstimatedCost = updated.EstimatedCost;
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
