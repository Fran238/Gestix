namespace Gestix.Api.Models
{
    public class Invoice
    {
        public int Id { get; set; }
        public string InvoiceNumber { get; set; } = string.Empty; // FAC-2026-001
        public int ClientId { get; set; }
        public Client? Client { get; set; }
        public int? WorkOrderId { get; set; }
        public WorkOrder? WorkOrder { get; set; }
        public int? QuotationId { get; set; }

        public string PaymentMethod { get; set; } = "Efectivo"; // Efectivo, Tarjeta, Transferencia, Mixto
        public string PaymentStatus { get; set; } = "Pagado"; // Pagado, Pendiente, Parcial, Anulado
        public decimal Subtotal { get; set; }
        public decimal TaxRate { get; set; } = 16;
        public decimal TaxAmount { get; set; }
        public decimal Discount { get; set; }
        public decimal Total { get; set; }
        public decimal AmountPaid { get; set; }

        public string Notes { get; set; } = string.Empty;
        public DateTime IssuedAt { get; set; } = DateTime.UtcNow;
        public DateTime? DueDate { get; set; }
        public List<InvoiceItem> Items { get; set; } = new();
    }

    public class InvoiceItem
    {
        public int Id { get; set; }
        public int InvoiceId { get; set; }
        public int? ProductId { get; set; }
        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; } = 1;
        public decimal UnitPrice { get; set; }
        public decimal Subtotal { get; set; }
    }
}
