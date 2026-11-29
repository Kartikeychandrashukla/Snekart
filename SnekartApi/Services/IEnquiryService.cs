using SnekartApi.DTOs;
using SnekartApi.Models;

namespace SnekartApi.Services
{
    public interface IEnquiryService
    {
        Task<List<Enquiry>> GetAllAsync();
        Task<EnquiryResult> SubmitAsync(EnquiryRequest req);
        Task<EnquiryResult> UpdateAsync(int id, EnquiryUpdateRequest req);
        Task<EnquiryResult> DeleteAsync(int id);
    }

    public class EnquiryResult
    {
        public bool Success { get; set; }
        public bool NotFound { get; set; }
        public string Message { get; set; } = "";
    }
}
