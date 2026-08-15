using Gestix.Api.Models;
using Gestix.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(GestixDbContext context)
        {
            await context.Database.EnsureCreatedAsync();

            // 1. Semilla de Usuarios
            if (!await context.Users.AnyAsync())
            {
                var admin = new User
                {
                    FullName = "Administrador Principal",
                    Email = "admin@gestix.com",
                    PasswordHash = SkuGeneratorService.HashPassword("Admin123*"),
                    Role = "Admin",
                    IsActive = true,
                    CanManageInventory = true,
                    CanAdjustStock = true,
                    CanManageWorkOrders = true,
                    CanManageQuotations = true,
                    CanManageInvoices = true,
                    CanManageClients = true,
                    CanManageUsers = true,
                    CreatedAt = DateTime.UtcNow
                };

                var tecnico = new User
                {
                    FullName = "Carlos Méndez (Técnico Master)",
                    Email = "tecnico@gestix.com",
                    PasswordHash = SkuGeneratorService.HashPassword("Tecnico123*"),
                    Role = "Tecnico",
                    IsActive = true,
                    CanManageInventory = true,
                    CanAdjustStock = true,
                    CanManageWorkOrders = true,
                    CanManageQuotations = true,
                    CanManageInvoices = false,
                    CanManageClients = true,
                    CanManageUsers = false,
                    CreatedAt = DateTime.UtcNow
                };

                var recepcion = new User
                {
                    FullName = "Lucía Gómez (Recepción)",
                    Email = "recepcion@gestix.com",
                    PasswordHash = SkuGeneratorService.HashPassword("Recepcion123*"),
                    Role = "Recepcionista",
                    IsActive = true,
                    CanManageInventory = true,
                    CanAdjustStock = false,
                    CanManageWorkOrders = true,
                    CanManageQuotations = false,
                    CanManageInvoices = true,
                    CanManageClients = true,
                    CanManageUsers = false,
                    CreatedAt = DateTime.UtcNow
                };

                context.Users.AddRange(admin, tecnico, recepcion);
                await context.SaveChangesAsync();
            }

            // 2. Semilla de Clientes
            if (!await context.Clients.AnyAsync())
            {
                var clients = new List<Client>
                {
                    new Client
                    {
                        FullName = "Alejandro Morales",
                        Phone = "+52 55 4123 8899",
                        Email = "amorales@empresa.com",
                        Identification = "MORAL890214",
                        Address = "Av. Reforma 222, CDMX",
                        Notes = "Cliente corporativo frecuente - prioridad alta"
                    },
                    new Client
                    {
                        FullName = "Sofía Valenzuela",
                        Phone = "+52 55 9988 7766",
                        Email = "sofia.valenzuela@gmail.com",
                        Identification = "VALS951010",
                        Address = "Col. Del Valle, Calle Amores 105",
                        Notes = "Diseñadora gráfica - equipos de alto rendimiento"
                    },
                    new Client
                    {
                        FullName = "Roberto Domínguez",
                        Phone = "+52 55 3344 5566",
                        Email = "rdominguez@techhub.net",
                        Identification = "DOMR820305",
                        Address = "Insurgentes Sur 1602",
                        Notes = "Mantenimiento preventivo periódico"
                    }
                };
                context.Clients.AddRange(clients);
                await context.SaveChangesAsync();
            }

            // 3. Semilla de Inventario
            if (!await context.Products.AnyAsync())
            {
                var products = new List<Product>
                {
                    new Product
                    {
                        Sku = "GSTX-MEM-RAM-001928",
                        Name = "Memoria RAM Kingston Fury 16GB DDR4 3200MHz",
                        Category = "Memorias RAM",
                        Description = "Módulo de memoria DDR4 CL16 para equipos de escritorio y gaming",
                        CostPrice = 38.00m,
                        SalePrice = 59.99m,
                        Stock = 14,
                        MinStockAlert = 4,
                        Location = "Estante A-1",
                        CreatedAt = DateTime.UtcNow
                    },
                    new Product
                    {
                        Sku = "GSTX-ALM-SSD-002145",
                        Name = "Disco Estado Sólido Kingston NV2 1TB NVMe PCIe 4.0",
                        Category = "Almacenamiento SSD",
                        Description = "M.2 2280 lectura 3500MB/s escritura 2100MB/s",
                        CostPrice = 45.00m,
                        SalePrice = 74.50m,
                        Stock = 9,
                        MinStockAlert = 3,
                        Location = "Estante A-2",
                        CreatedAt = DateTime.UtcNow
                    },
                    new Product
                    {
                        Sku = "GSTX-REF-PST-003882",
                        Name = "Pasta Térmica Arctic MX-4 4g Alto Rendimiento",
                        Category = "Refrigeración",
                        Description = "Compuesto térmico micropartículas de carbono para CPU y GPU",
                        CostPrice = 6.50m,
                        SalePrice = 14.00m,
                        Stock = 25,
                        MinStockAlert = 5,
                        Location = "Cajón B-3",
                        CreatedAt = DateTime.UtcNow
                    },
                    new Product
                    {
                        Sku = "GSTX-PAN-DIS-004312",
                        Name = "Pantalla Display IPS 15.6 FHD 30 Pines Slim",
                        Category = "Pantallas",
                        Description = "Repuesto compatible con Asus, Lenovo, HP, Dell 1080p",
                        CostPrice = 62.00m,
                        SalePrice = 110.00m,
                        Stock = 3,
                        MinStockAlert = 2,
                        Location = "Estante C-1 (Frágil)",
                        CreatedAt = DateTime.UtcNow
                    },
                    new Product
                    {
                        Sku = "GSTX-PWR-CAR-005677",
                        Name = "Cargador Universal Laptop 90W con 10 Puntas",
                        Category = "Alimentación",
                        Description = "Protección contra sobrevoltaje y cortocircuitos multivoltaje 15-20V",
                        CostPrice = 18.00m,
                        SalePrice = 35.00m,
                        Stock = 8,
                        MinStockAlert = 3,
                        Location = "Estante B-2",
                        CreatedAt = DateTime.UtcNow
                    }
                };
                context.Products.AddRange(products);
                await context.SaveChangesAsync();
            }

            // 4. Semilla de Órdenes de Recepción de Equipos
            if (!await context.WorkOrders.AnyAsync())
            {
                var client1 = await context.Clients.FirstAsync();
                var client2 = await context.Clients.Skip(1).FirstAsync();

                var orders = new List<WorkOrder>
                {
                    new WorkOrder
                    {
                        OrderNumber = "GSTX-OST-1001",
                        ClientId = client1.Id,
                        DeviceType = "Laptop",
                        Brand = "Lenovo",
                        Model = "ThinkPad E14 Gen 4",
                        SerialNumber = "PF4992LA",
                        Passcode = "admin2026",
                        AccessoriesReceived = "Cargador original USB-C 65W, funda negra",
                        ReportedIssue = "El equipo se sobrecalienta y se apaga a los 10 minutos de uso. Ventilador hace ruido extraño.",
                        TechnicalDiagnosis = "Pasta térmica cristalizada y ventilador obstruido por polvo. Requiere mantenimiento térmico profundo.",
                        SolutionDetails = "Limpieza de disipador, lubricación de cooler y aplicación de Arctic MX-4.",
                        Status = "EnReparacion",
                        Priority = "Alta",
                        AssignedTechnician = "Carlos Méndez",
                        EstimatedCost = 45.00m,
                        FinalCost = 45.00m,
                        AdvancePayment = 20.00m,
                        EntryDate = DateTime.UtcNow.AddDays(-2),
                        PromisedDate = DateTime.UtcNow.AddDays(1)
                    },
                    new WorkOrder
                    {
                        OrderNumber = "GSTX-OST-1002",
                        ClientId = client2.Id,
                        DeviceType = "Laptop",
                        Brand = "Dell",
                        Model = "XPS 15 9500",
                        SerialNumber = "8FGT122",
                        Passcode = "Patrón Z",
                        AccessoriesReceived = "Cargador 130W",
                        ReportedIssue = "Pantalla con líneas verticales y parpadeo tras caída ligera.",
                        TechnicalDiagnosis = "Panel IPS con daño en matriz flex interna. Se cotiza reemplazo de pantalla completa.",
                        SolutionDetails = "Instalación de Display FHD IPS Slim 15.6 y calibración de bisagras.",
                        Status = "Presupuestado",
                        Priority = "Urgente",
                        AssignedTechnician = "Carlos Méndez",
                        EstimatedCost = 145.00m,
                        FinalCost = 145.00m,
                        AdvancePayment = 0.00m,
                        EntryDate = DateTime.UtcNow.AddDays(-1),
                        PromisedDate = DateTime.UtcNow.AddDays(2)
                    },
                    new WorkOrder
                    {
                        OrderNumber = "GSTX-OST-1003",
                        ClientId = client1.Id,
                        DeviceType = "Desktop",
                        Brand = "Custom PC",
                        Model = "Core i7 RTX 4070",
                        SerialNumber = "CUST-9921",
                        Passcode = "Sin contraseña",
                        AccessoriesReceived = "Solo gabinete y cable de poder",
                        ReportedIssue = "Actualización de almacenamiento e instalación limpia de Windows 11 Pro.",
                        TechnicalDiagnosis = "Equipo en óptimo estado, se procederá a instalar SSD NVMe 1TB.",
                        SolutionDetails = "Instalación de SSD Kingston NV2 1TB, clonado de partición y optimización.",
                        Status = "Listo",
                        Priority = "Normal",
                        AssignedTechnician = "Carlos Méndez",
                        EstimatedCost = 95.00m,
                        FinalCost = 95.00m,
                        AdvancePayment = 50.00m,
                        EntryDate = DateTime.UtcNow.AddDays(-3),
                        PromisedDate = DateTime.UtcNow.AddDays(-1),
                        CompletionDate = DateTime.UtcNow.AddHours(-4)
                    }
                };
                context.WorkOrders.AddRange(orders);
                await context.SaveChangesAsync();
            }

            // 5. Semilla de Cotizaciones
            if (!await context.Quotations.AnyAsync())
            {
                var client2 = await context.Clients.Skip(1).FirstAsync();
                var quotation = new Quotation
                {
                    QuotationNumber = "GSTX-COT-2001",
                    ClientId = client2.Id,
                    Title = "Reemplazo de Display y Mantenimiento Dell XPS 15",
                    Notes = "Precios incluyen instalación, garantía de 6 meses en refacción y mano de obra calificada.",
                    Status = "Pendiente",
                    Subtotal = 145.00m,
                    TaxRate = 16.00m,
                    TaxAmount = 23.20m,
                    Total = 168.20m,
                    CreatedAt = DateTime.UtcNow.AddDays(-1),
                    ValidUntil = DateTime.UtcNow.AddDays(14),
                    Items = new List<QuotationItem>
                    {
                        new QuotationItem
                        {
                            Description = "Pantalla Display IPS 15.6 FHD 30 Pines",
                            Quantity = 1,
                            UnitPrice = 110.00m,
                            Subtotal = 110.00m
                        },
                        new QuotationItem
                        {
                            Description = "Mano de obra especializada e instalación",
                            Quantity = 1,
                            UnitPrice = 35.00m,
                            Subtotal = 35.00m
                        }
                    }
                };
                context.Quotations.Add(quotation);
                await context.SaveChangesAsync();
            }

            // 6. Semilla de Facturación
            if (!await context.Invoices.AnyAsync())
            {
                var client1 = await context.Clients.FirstAsync();
                var invoice = new Invoice
                {
                    InvoiceNumber = "GSTX-FAC-3001",
                    ClientId = client1.Id,
                    PaymentMethod = "Transferencia",
                    PaymentStatus = "Pagado",
                    Subtotal = 95.00m,
                    TaxRate = 16.00m,
                    TaxAmount = 15.20m,
                    Total = 110.20m,
                    AmountPaid = 110.20m,
                    Notes = "Servicio de actualización NVMe 1TB + Mano de obra. Garantía 1 año.",
                    IssuedAt = DateTime.UtcNow.AddDays(-1),
                    Items = new List<InvoiceItem>
                    {
                        new InvoiceItem
                        {
                            Description = "Disco Estado Sólido Kingston NV2 1TB NVMe PCIe 4.0",
                            Quantity = 1,
                            UnitPrice = 74.50m,
                            Subtotal = 74.50m
                        },
                        new InvoiceItem
                        {
                            Description = "Servicio técnico instalación y optimización de SO",
                            Quantity = 1,
                            UnitPrice = 20.50m,
                            Subtotal = 20.50m
                        }
                    }
                };
                context.Invoices.Add(invoice);
                await context.SaveChangesAsync();
            }
        }
    }
}
