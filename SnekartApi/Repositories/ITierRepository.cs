using SnekartApi.Models;

namespace SnekartApi.Repositories
{
    public enum TierDeleteOutcome
    {
        NotFound,
        Deleted,
        InUse,
    }

    public interface ITierRepository
    {
        Task<List<Tier>> GetAllAsync();
        Task<Tier> AddAsync(Tier tier);
        Task<bool> UpdateAsync(Tier tier);
        Task<TierDeleteOutcome> DeleteAsync(int id);
    }
}
