using SnekartApi.Models;

namespace SnekartApi.Repositories
{
    public interface IEnquiryRepository
    {
        Task<List<Enquiry>> GetAllAsync();
        Task<Enquiry> AddAsync(Enquiry enquiry);
        Task<bool> UpdateAsync(int id, string status, string? notes);
        Task<bool> DeleteAsync(int id);
    }
}
