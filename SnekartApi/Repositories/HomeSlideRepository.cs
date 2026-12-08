using Dapper;
using SnekartApi.Data;
using SnekartApi.Models;

namespace SnekartApi.Repositories
{
    public class HomeSlideRepository : IHomeSlideRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public HomeSlideRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<List<HomeSlide>> GetAllAsync()
        {
            using var conn = _connectionFactory.CreateConnection();

            var slides = await conn.QueryAsync<HomeSlide>("SELECT * FROM usp_homeslide_getall()");
            return slides.ToList();
        }

        public async Task SaveAsync(HomeSlide s)
        {
            using var conn = _connectionFactory.CreateConnection();

            await conn.ExecuteAsync(
                "SELECT usp_homeslide_save(@Slot, @Video, @Poster, @Caption, @LinkUrl, @LinkText)",
                new { s.Slot, s.Video, s.Poster, s.Caption, s.LinkUrl, s.LinkText });
        }

        public async Task<bool> DeleteAsync(int slot)
        {
            using var conn = _connectionFactory.CreateConnection();

            return await conn.ExecuteScalarAsync<bool>(
                "SELECT usp_homeslide_delete(@Slot)",
                new { Slot = slot });
        }
    }
}
