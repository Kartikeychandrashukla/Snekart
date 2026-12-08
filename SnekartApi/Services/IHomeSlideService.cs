using SnekartApi.DTOs;
using SnekartApi.Models;

namespace SnekartApi.Services
{
    public interface IHomeSlideService
    {
        Task<List<HomeSlide>> GetAllAsync();
        Task<HomeSlideResult> SaveAsync(int slot, HomeSlideRequest req);
        Task<HomeSlideResult> DeleteAsync(int slot);
    }

    public class HomeSlideResult
    {
        public bool Success { get; set; }
        public bool NotFound { get; set; }
        public string Message { get; set; } = "";
    }
}
