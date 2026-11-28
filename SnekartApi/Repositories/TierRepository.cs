using Dapper;
using SnekartApi.Data;
using SnekartApi.Models;

namespace SnekartApi.Repositories
{
    public class TierRepository : ITierRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public TierRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<List<Tier>> GetAllAsync()
        {
            using var conn = _connectionFactory.CreateConnection();
            var tiers = await conn.QueryAsync<Tier>("SELECT * FROM usp_tier_getall()");
            return tiers.ToList();
        }

        public async Task<Tier> AddAsync(Tier t)
        {
            using var conn = _connectionFactory.CreateConnection();

            t.Id = await conn.ExecuteScalarAsync<int>(
                "SELECT usp_tier_add(@Name, @PriceMin, @PriceMax, @Color, @SortOrder, @CreatedAt)",
                new { t.Name, t.PriceMin, t.PriceMax, t.Color, t.SortOrder, t.CreatedAt });

            return t;
        }

        // Also renames the tier on every product that uses it (see usp_tier_update).
        public async Task<bool> UpdateAsync(Tier t)
        {
            using var conn = _connectionFactory.CreateConnection();

            return await conn.ExecuteScalarAsync<bool>(
                "SELECT usp_tier_update(@Id, @Name, @PriceMin, @PriceMax, @Color, @SortOrder)",
                new { t.Id, t.Name, t.PriceMin, t.PriceMax, t.Color, t.SortOrder });
        }

        public async Task<TierDeleteOutcome> DeleteAsync(int id)
        {
            using var conn = _connectionFactory.CreateConnection();

            var result = await conn.ExecuteScalarAsync<int>("SELECT usp_tier_delete(@Id)", new { Id = id });
            return (TierDeleteOutcome)result;
        }
    }
}
