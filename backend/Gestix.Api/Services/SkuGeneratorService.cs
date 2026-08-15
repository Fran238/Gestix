using Gestix.Api.Data;
using Gestix.Api.Models;
using System.Security.Cryptography;
using System.Text;

namespace Gestix.Api.Services
{
    public class SkuGeneratorService
    {
        public static string GenerateSku(string category, string name, int nextSequence)
        {
            string catPrefix = "GEN";
            if (!string.IsNullOrWhiteSpace(category))
            {
                var clean = new string(category.Where(char.IsLetterOrDigit).ToArray()).ToUpperInvariant();
                catPrefix = clean.Length >= 3 ? clean.Substring(0, 3) : clean.PadRight(3, 'X');
            }

            string namePrefix = "PRD";
            if (!string.IsNullOrWhiteSpace(name))
            {
                var cleanName = new string(name.Where(char.IsLetterOrDigit).ToArray()).ToUpperInvariant();
                namePrefix = cleanName.Length >= 3 ? cleanName.Substring(0, 3) : cleanName.PadRight(3, 'X');
            }

            string randomPart = RandomNumberGenerator.GetInt32(100, 999).ToString();
            return $"GSTX-{catPrefix}-{namePrefix}-{nextSequence:D3}{randomPart}";
        }

        public static string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password + "GestixSecureSalt2026"));
            return Convert.ToBase64String(hashedBytes);
        }

        public static bool VerifyPassword(string password, string hash)
        {
            return HashPassword(password) == hash;
        }
    }
}
