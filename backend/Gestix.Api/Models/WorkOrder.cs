namespace Gestix.Api.Models
{
    public class WorkOrder
    {
        public int Id { get; set; }
        public string OrderNumber { get; set; } = string.Empty; // OST-2026-001
        public int ClientId { get; set; }
        public Client? Client { get; set; }

        // Datos del equipo
        public string DeviceType { get; set; } = "Laptop"; // Laptop, Desktop, All-In-One, Consola, Mac, Impresora
        public string Brand { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public string SerialNumber { get; set; } = string.Empty;
        public string Passcode { get; set; } = string.Empty; // PIN o Contraseña de desbloqueo
        public string AccessoriesReceived { get; set; } = string.Empty; // Cargador, Bolso, Mouse
        
        // Falla y Diagnóstico
        public string ReportedIssue { get; set; } = string.Empty;
        public string? TechnicalDiagnosis { get; set; }
        public string? SolutionDetails { get; set; }

        // Estado del equipo: Recibido, Diagnostico, Presupuestado, EnReparacion, Listo, Entregado, Cancelado
        public string Status { get; set; } = "Recibido";
        public string Priority { get; set; } = "Normal"; // Baja, Normal, Alta, Urgente

        // Asignación y Costos
        public string? AssignedTechnician { get; set; }
        public decimal EstimatedCost { get; set; }
        public decimal FinalCost { get; set; }
        public decimal AdvancePayment { get; set; } // Anticipo abonado

        public DateTime EntryDate { get; set; } = DateTime.UtcNow;
        public DateTime? PromisedDate { get; set; }
        public DateTime? CompletionDate { get; set; }
        public DateTime? DeliveryDate { get; set; }
    }
}
