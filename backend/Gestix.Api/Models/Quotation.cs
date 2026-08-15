namespace Gestix.Api.Models
{
    public class Quotation
    {
        public int Id { get; set; }
        public string QuotationNumber { get; set; } = string.Empty; // COT-2026-001
        public int ClientId { get; set; }
        public Client? Client { get; set; }
        public int? WorkOrderId { get; set; }
        public WorkOrder? WorkOrder { get; set; }

        public string Title { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public string Status { get; set; } = "Pendiente"; // Pendiente, Aprobada, Rechazada, Facturada
        
        public decimal Subtotal { get; set; }
        public decimal TaxRate { get; set; } = 16; // Porcentaje IVA/Tax
        public decimal TaxAmount { get; set; }
        public decimal Total { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime ValidUntil { get; set; } = DateTime.UtcNow.AddDays(15);
        public List<QuotationItem> Items { get; set; } = new();
    }

    public class QuotationItem
    {
        public int Id { get; set; }
        public int QuotationId { get; set; }
        public int? ProductId { get; set; } // Opcional si es mano de obra pura
        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; } = 1;
        public decimal UnitPrice { get; set; }
        public decimal Subtotal { get; set; }
    }
}
