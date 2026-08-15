using Gestix.Api.Models;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Gestix.Api.Services
{
    public class AuthService
    {
        private readonly IConfiguration _config;

        public AuthService(IConfiguration config)
        {
            _config = config;
        }

        public string GenerateJwtToken(User user)
        {
            var key = _config["Jwt:Key"] ?? "GestixSuperSecretKeyForAuthentication2026!#*";
            var issuer = _config["Jwt:Issuer"] ?? "GestixServer";
            var audience = _config["Jwt:Audience"] ?? "GestixApp";

            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim("name", user.FullName),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim("CanManageInventory", user.CanManageInventory.ToString()),
                new Claim("CanAdjustStock", user.CanAdjustStock.ToString()),
                new Claim("CanManageWorkOrders", user.CanManageWorkOrders.ToString()),
                new Claim("CanManageQuotations", user.CanManageQuotations.ToString()),
                new Claim("CanManageInvoices", user.CanManageInvoices.ToString()),
                new Claim("CanManageClients", user.CanManageClients.ToString()),
                new Claim("CanManageUsers", user.CanManageUsers.ToString())
            };

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
