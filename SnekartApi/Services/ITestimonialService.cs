using SnekartApi.DTOs;
using SnekartApi.Models;

namespace SnekartApi.Services
{
    public interface ITestimonialService
    {
        Task<List<Testimonial>> GetAllAsync(bool publishedOnly);
        Task<TestimonialResult> CreateAsync(TestimonialRequest req);
        Task<TestimonialResult> UpdateAsync(int id, TestimonialRequest req);
        Task<TestimonialResult> DeleteAsync(int id);
    }

    public class TestimonialResult
    {
        public bool Success { get; set; }
        public bool NotFound { get; set; }
        public string Message { get; set; } = "";
        public Testimonial? Testimonial { get; set; }
    }
}
