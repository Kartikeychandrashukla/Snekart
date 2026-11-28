using Dapper;
using SnekartApi.Data;
using SnekartApi.Models;

namespace SnekartApi.Repositories
{
    public class TestimonialRepository : ITestimonialRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public TestimonialRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<List<Testimonial>> GetAllAsync(bool publishedOnly)
        {
            using var conn = _connectionFactory.CreateConnection();

            var testimonials = await conn.QueryAsync<Testimonial>(
                "SELECT * FROM usp_testimonial_getall(@PublishedOnly)",
                new { PublishedOnly = publishedOnly });

            return testimonials.ToList();
        }

        public async Task<Testimonial> AddAsync(Testimonial t)
        {
            using var conn = _connectionFactory.CreateConnection();

            t.Id = await conn.ExecuteScalarAsync<int>(
                "SELECT usp_testimonial_add(@CustomerName, @Location, @Quote, @Image, @Video, @IsPublished, @SortOrder, @CreatedAt)",
                new { t.CustomerName, t.Location, t.Quote, t.Image, t.Video, t.IsPublished, t.SortOrder, t.CreatedAt });

            return t;
        }

        public async Task<bool> UpdateAsync(Testimonial t)
        {
            using var conn = _connectionFactory.CreateConnection();

            return await conn.ExecuteScalarAsync<bool>(
                "SELECT usp_testimonial_update(@Id, @CustomerName, @Location, @Quote, @Image, @Video, @IsPublished, @SortOrder)",
                new { t.Id, t.CustomerName, t.Location, t.Quote, t.Image, t.Video, t.IsPublished, t.SortOrder });
        }

        public async Task<bool> DeleteAsync(int id)
        {
            using var conn = _connectionFactory.CreateConnection();

            return await conn.ExecuteScalarAsync<bool>(
                "SELECT usp_testimonial_delete(@Id)",
                new { Id = id });
        }
    }
}
