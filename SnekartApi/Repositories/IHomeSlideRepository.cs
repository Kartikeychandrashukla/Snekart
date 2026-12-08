using SnekartApi.Models;

namespace SnekartApi.Repositories
{
    public interface IHomeSlideRepository
    {
        Task<List<HomeSlide>> GetAllAsync();
        Task SaveAsync(HomeSlide slide);
        Task<bool> DeleteAsync(int slot);
    }
}
