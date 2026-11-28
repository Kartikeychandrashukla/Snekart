using SnekartApi.DTOs;
using SnekartApi.Models;

namespace SnekartApi.Services
{
    public interface ITierService
    {
        Task<List<Tier>> GetAllAsync();
        Task<TierResult> CreateAsync(TierRequest req);
        Task<TierResult> UpdateAsync(int id, TierRequest req);
        Task<TierResult> DeleteAsync(int id);
    }

    public class TierResult
    {
        public bool Success { get; set; }
        public bool NotFound { get; set; }
        public string Message { get; set; } = "";
        public Tier? Tier { get; set; }
    }
}
