using SnekartApi.Models;

namespace SnekartApi.Repositories
{
    public interface ITestimonialRepository
    {
        Task<List<Testimonial>> GetAllAsync(bool publishedOnly);
        Task<Testimonial> AddAsync(Testimonial testimonial);
        Task<bool> UpdateAsync(Testimonial testimonial);
        Task<bool> DeleteAsync(int id);
    }
}
