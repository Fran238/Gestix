using Gestix.Api.Data;
using Gestix.Api.Models;
using Gestix.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly GestixDbContext _context;

        public UsersController(GestixDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _context.Users
                .OrderByDescending(u => u.Id)
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.Role,
                    u.IsActive,
                    u.CreatedAt,
                    u.CanManageInventory,
                    u.CanAdjustStock,
                    u.CanManageWorkOrders,
                    u.CanManageQuotations,
                    u.CanManageInvoices,
                    u.CanManageClients,
                    u.CanManageUsers
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound(new { message = "Usuario no encontrado" });

            return Ok(new
            {
                user.Id,
                user.FullName,
                user.Email,
                user.Role,
                user.IsActive,
                user.CreatedAt,
                user.CanManageInventory,
                user.CanAdjustStock,
                user.CanManageWorkOrders,
                user.CanManageQuotations,
                user.CanManageInvoices,
                user.CanManageClients,
                user.CanManageUsers
            });
        }

        public class CreateUserDto
        {
            public string FullName { get; set; } = string.Empty;
            public string Email { get; set; } = string.Empty;
            public string Password { get; set; } = string.Empty;
            public string Role { get; set; } = "Tecnico";
            public bool IsActive { get; set; } = true;
            public bool CanManageInventory { get; set; } = true;
            public bool CanAdjustStock { get; set; } = true;
            public bool CanManageWorkOrders { get; set; } = true;
            public bool CanManageQuotations { get; set; } = true;
            public bool CanManageInvoices { get; set; } = true;
            public bool CanManageClients { get; set; } = true;
            public bool CanManageUsers { get; set; } = false;
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateUserDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest(new { message = "El correo y contraseña son obligatorios." });
            }

            var exists = await _context.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.Trim().ToLower());
            if (exists)
            {
                return BadRequest(new { message = "Ya existe un usuario registrado con este correo electrónico." });
            }

            var user = new User
            {
                FullName = dto.FullName.Trim(),
                Email = dto.Email.Trim().ToLower(),
                PasswordHash = SkuGeneratorService.HashPassword(dto.Password),
                Role = dto.Role,
                IsActive = dto.IsActive,
                CanManageInventory = dto.CanManageInventory,
                CanAdjustStock = dto.CanAdjustStock,
                CanManageWorkOrders = dto.CanManageWorkOrders,
                CanManageQuotations = dto.CanManageQuotations,
                CanManageInvoices = dto.CanManageInvoices,
                CanManageClients = dto.CanManageClients,
                CanManageUsers = dto.CanManageUsers,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Usuario creado exitosamente", userId = user.Id });
        }

        public class UpdateUserDto
        {
            public string FullName { get; set; } = string.Empty;
            public string Email { get; set; } = string.Empty;
            public string? Password { get; set; } // Opcional al editar
            public string Role { get; set; } = "Tecnico";
            public bool IsActive { get; set; } = true;
            public bool CanManageInventory { get; set; }
            public bool CanAdjustStock { get; set; }
            public bool CanManageWorkOrders { get; set; }
            public bool CanManageQuotations { get; set; }
            public bool CanManageInvoices { get; set; }
            public bool CanManageClients { get; set; }
            public bool CanManageUsers { get; set; }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateUserDto dto)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound(new { message = "Usuario no encontrado" });

            var emailExists = await _context.Users.AnyAsync(u => u.Id != id && u.Email.ToLower() == dto.Email.Trim().ToLower());
            if (emailExists)
            {
                return BadRequest(new { message = "Ese correo ya está siendo utilizado por otro usuario." });
            }

            user.FullName = dto.FullName;
            user.Email = dto.Email.Trim().ToLower();
            user.Role = dto.Role;
            user.IsActive = dto.IsActive;
            user.CanManageInventory = dto.CanManageInventory;
            user.CanAdjustStock = dto.CanAdjustStock;
            user.CanManageWorkOrders = dto.CanManageWorkOrders;
            user.CanManageQuotations = dto.CanManageQuotations;
            user.CanManageInvoices = dto.CanManageInvoices;
            user.CanManageClients = dto.CanManageClients;
            user.CanManageUsers = dto.CanManageUsers;

            if (!string.IsNullOrWhiteSpace(dto.Password))
            {
                user.PasswordHash = SkuGeneratorService.HashPassword(dto.Password);
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Usuario y permisos actualizados correctamente" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound(new { message = "Usuario no encontrado" });

            if (user.Email.ToLower() == "admin@gestix.com")
            {
                return BadRequest(new { message = "No se puede eliminar el usuario Administrador principal del sistema." });
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Usuario eliminado correctamente" });
        }
    }
}
