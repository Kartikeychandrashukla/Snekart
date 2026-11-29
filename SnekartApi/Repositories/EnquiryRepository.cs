using Dapper;
using SnekartApi.Data;
using SnekartApi.Models;

namespace SnekartApi.Repositories
{
    public class EnquiryRepository : IEnquiryRepository
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public EnquiryRepository(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<List<Enquiry>> GetAllAsync()
        {
            using var conn = _connectionFactory.CreateConnection();

            var enquiries = await conn.QueryAsync<Enquiry>("SELECT * FROM usp_enquiry_getall()");
            return enquiries.ToList();
        }

        public async Task<Enquiry> AddAsync(Enquiry e)
        {
            using var conn = _connectionFactory.CreateConnection();

            // A C# DateTime goes to Postgres as a timestamp; the function takes a DATE, so cast it.
            e.Id = await conn.ExecuteScalarAsync<int>(
                "SELECT usp_enquiry_add(@Name, @Company, @Phone, @Email, @Quantity, @Budget, @Occasion, CAST(@DeliveryDate AS DATE), @Message)",
                new { e.Name, e.Company, e.Phone, e.Email, e.Quantity, e.Budget, e.Occasion, e.DeliveryDate, e.Message });

            return e;
        }

        public async Task<bool> UpdateAsync(int id, string status, string? notes)
        {
            using var conn = _connectionFactory.CreateConnection();

            return await conn.ExecuteScalarAsync<bool>(
                "SELECT usp_enquiry_update(@Id, @Status, @Notes)",
                new { Id = id, Status = status, Notes = notes });
        }

        public async Task<bool> DeleteAsync(int id)
        {
            using var conn = _connectionFactory.CreateConnection();

            return await conn.ExecuteScalarAsync<bool>(
                "SELECT usp_enquiry_delete(@Id)",
                new { Id = id });
        }
    }
}
