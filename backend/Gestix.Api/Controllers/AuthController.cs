using Gestix.Api.Data;
using Gestix.Api.Models;
using Gestix.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Gestix.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly GestixDbContext _context;
        private readonly AuthService _authService;

        public AuthController(GestixDbContext context, AuthService authService)
        {
            _context = context;
            _authService = authService;
        }

        public class LoginDto
        {
            public string Email { get; set; } = string.Empty;
            public string Password { get; set; } = string.Empty;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest(new { message = "Por favor ingrese usuario y contraseña." });
            }

            var input = dto.Email.Trim().ToLower();
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == input || (input == "admin" && u.Role == "Admin"));
            if (user == null || !user.IsActive)
            {
                return Unauthorized(new { message = "Credenciales incorrectas o usuario no encontrado." });
            }

            bool isValid = SkuGeneratorService.VerifyPassword(dto.Password, user.PasswordHash);
            if (!isValid)
            {
                return Unauthorized(new { message = "Contraseña incorrecta." });
            }

            var token = _authService.GenerateJwtToken(user);

            return Ok(new
            {
                token,
                user = new
                {
                    user.Id,
                    user.FullName,
                    user.Email,
                    user.Role,
                    user.CanManageInventory,
                    user.CanAdjustStock,
                    user.CanManageWorkOrders,
                    user.CanManageQuotations,
                    user.CanManageInvoices,
                    user.CanManageClients,
                    user.CanManageUsers
                }
            });
        }
    }
}
