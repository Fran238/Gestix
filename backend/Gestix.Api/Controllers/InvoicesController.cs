using Gestix.Api.Data;
using Gestix.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InvoicesController : ControllerBase
    {
        private readonly GestixDbContext _context;

        public InvoicesController(GestixDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? paymentStatus)
        {
            var query = _context.Invoices
                .Include(i => i.Client)
                .Include(i => i.Items)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(paymentStatus) && paymentStatus != "Todos")
            {
                query = query.Where(i => i.PaymentStatus == paymentStatus);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(i =>
                    i.InvoiceNumber.ToLower().Contains(term) ||
                    (i.Client != null && i.Client.FullName.ToLower().Contains(term)));
            }

            var invoices = await query.OrderByDescending(i => i.Id).ToListAsync();
            return Ok(invoices);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var invoice = await _context.Invoices
                .Include(i => i.Client)
                .Include(i => i.Items)
                .Include(i => i.WorkOrder)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (invoice == null) return NotFound(new { message = "Factura no encontrada." });
            return Ok(invoice);
        }

        public class CreateInvoiceDto
        {
            public int? ClientId { get; set; }
            public string? ClientName { get; set; }
            public string? ClientPhone { get; set; }
            public string PaymentMethod { get; set; } = "Efectivo";
            public string PaymentStatus { get; set; } = "Pagado";
            public decimal TaxRate { get; set; } = 0;
            public decimal Discount { get; set; } = 0;
            public string Notes { get; set; } = string.Empty;
            public int? QuotationId { get; set; }
            public int? WorkOrderId { get; set; }
            public List<InvoiceItem> Items { get; set; } = new();
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateInvoiceDto dto)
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
                return BadRequest(new { message = "Debe ingresar el nombre del cliente para facturar." });
            }

            int count = await _context.Invoices.CountAsync() + 1;
            var invoice = new Invoice
            {
                InvoiceNumber = $"GSTX-FAC-{count:D4}",
                ClientId = clientId,
                PaymentMethod = dto.PaymentMethod,
                PaymentStatus = dto.PaymentStatus,
                TaxRate = dto.TaxRate,
                Discount = dto.Discount,
                Notes = dto.Notes,
                QuotationId = dto.QuotationId,
                WorkOrderId = dto.WorkOrderId,
                IssuedAt = DateTime.UtcNow,
                Items = dto.Items
            };

            decimal subtotal = 0;
            foreach (var item in invoice.Items)
            {
                item.Subtotal = item.Quantity * item.UnitPrice;
                subtotal += item.Subtotal;

                if (item.ProductId.HasValue && item.ProductId.Value > 0)
                {
                    var product = await _context.Products.FindAsync(item.ProductId.Value);
                    if (product != null)
                    {
                        int oldStock = product.Stock;
                        product.Stock = Math.Max(0, product.Stock - item.Quantity);
                        product.UpdatedAt = DateTime.UtcNow;

                        _context.StockAdjustmentLogs.Add(new StockAdjustmentLog
                        {
                            ProductId = product.Id,
                            QuantityChange = -item.Quantity,
                            PreviousStock = oldStock,
                            NewStock = product.Stock,
                            Reason = $"Venta / Factura {invoice.InvoiceNumber}",
                            ChangedBy = "Facturación",
                            Timestamp = DateTime.UtcNow
                        });
                    }
                }
            }

            invoice.Subtotal = subtotal;
            invoice.TaxAmount = Math.Round((subtotal - invoice.Discount) * (invoice.TaxRate / 100m), 2);
            invoice.Total = (subtotal - invoice.Discount) + invoice.TaxAmount;

            if (invoice.PaymentStatus == "Pagado")
            {
                invoice.AmountPaid = invoice.Total;
            }

            _context.Invoices.Add(invoice);

            if (invoice.QuotationId.HasValue && invoice.QuotationId.Value > 0)
            {
                var quot = await _context.Quotations.FindAsync(invoice.QuotationId.Value);
                if (quot != null)
                {
                    quot.Status = "Facturada";
                }
            }

            await _context.SaveChangesAsync();

            var created = await _context.Invoices
                .Include(i => i.Client)
                .Include(i => i.Items)
                .FirstOrDefaultAsync(i => i.Id == invoice.Id);

            return Ok(created);
        }

        [HttpPatch("{id}/payment")]
        public async Task<IActionResult> UpdatePayment(int id, [FromBody] decimal amountPaid)
        {
            var invoice = await _context.Invoices.FindAsync(id);
            if (invoice == null) return NotFound(new { message = "Factura no encontrada." });

            invoice.AmountPaid = amountPaid;
            if (invoice.AmountPaid >= invoice.Total)
            {
                invoice.PaymentStatus = "Pagado";
            }
            else if (invoice.AmountPaid > 0)
            {
                invoice.PaymentStatus = "Parcial";
            }

            await _context.SaveChangesAsync();
            return Ok(invoice);
        }
    }
}
