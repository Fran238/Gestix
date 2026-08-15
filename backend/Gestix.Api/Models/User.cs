namespace Gestix.Api.Models
{
    public class User
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "Tecnico"; // Admin, Tecnico, Recepcionista, Facturacion
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Permisos granulares (JSON o Flags)
        public bool CanManageInventory { get; set; } = true;
        public bool CanAdjustStock { get; set; } = true;
        public bool CanManageWorkOrders { get; set; } = true;
        public bool CanManageQuotations { get; set; } = true;
        public bool CanManageInvoices { get; set; } = true;
        public bool CanManageClients { get; set; } = true;
        public bool CanManageUsers { get; set; } = false;
    }
}
