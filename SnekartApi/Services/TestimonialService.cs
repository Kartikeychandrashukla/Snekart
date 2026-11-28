using SnekartApi.DTOs;
using SnekartApi.Models;
using SnekartApi.Repositories;

namespace SnekartApi.Services
{
    public class TestimonialService : ITestimonialService
    {
        private const int MaxNameLength = 100;
        private const int MaxLocationLength = 100;
        private const int MaxQuoteLength = 1000;
        private const int MaxUrlLength = 1000;

        private readonly ITestimonialRepository _repo;

        public TestimonialService(ITestimonialRepository repo)
        {
            _repo = repo;
        }

        public Task<List<Testimonial>> GetAllAsync(bool publishedOnly) => _repo.GetAllAsync(publishedOnly);

        public async Task<TestimonialResult> CreateAsync(TestimonialRequest req)
        {
            var error = Validate(req);
            if (error != null) return new TestimonialResult { Success = false, Message = error };

            try
            {
                var created = await _repo.AddAsync(Map(req, new Testimonial { CreatedAt = DateTime.UtcNow }));
                return new TestimonialResult { Success = true, Message = "Testimonial added.", Testimonial = created };
            }
            catch (Exception)
            {
                return new TestimonialResult { Success = false, Message = "Failed to add testimonial. Please try again." };
            }
        }

        public async Task<TestimonialResult> UpdateAsync(int id, TestimonialRequest req)
        {
            var error = Validate(req);
            if (error != null) return new TestimonialResult { Success = false, Message = error };

            try
            {
                var updated = await _repo.UpdateAsync(Map(req, new Testimonial { Id = id }));
                if (!updated)
                    return new TestimonialResult { Success = false, NotFound = true, Message = "Testimonial not found." };
                return new TestimonialResult { Success = true, Message = "Testimonial updated." };
            }
            catch (Exception)
            {
                return new TestimonialResult { Success = false, Message = "Failed to update testimonial. Please try again." };
            }
        }

        public async Task<TestimonialResult> DeleteAsync(int id)
        {
            try
            {
                var deleted = await _repo.DeleteAsync(id);
                if (!deleted)
                    return new TestimonialResult { Success = false, NotFound = true, Message = "Testimonial not found." };
                return new TestimonialResult { Success = true, Message = "Testimonial deleted." };
            }
            catch (Exception)
            {
                return new TestimonialResult { Success = false, Message = "Failed to delete testimonial. Please try again." };
            }
        }

        private static string? Validate(TestimonialRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.CustomerName)) return "Customer name is required.";
            if (string.IsNullOrWhiteSpace(req.Quote)) return "The testimonial text is required.";
            if (req.CustomerName.Trim().Length > MaxNameLength) return $"Customer name can be at most {MaxNameLength} characters.";
            if ((req.Location?.Trim().Length ?? 0) > MaxLocationLength) return $"Location can be at most {MaxLocationLength} characters.";
            if (req.Quote.Trim().Length > MaxQuoteLength) return $"The testimonial text can be at most {MaxQuoteLength} characters.";
            if (!IsSafeMediaUrl(req.Image)) return "Image must be an uploaded image or an http(s) link.";
            if (!IsSafeMediaUrl(req.Video)) return "Video must be an uploaded video or an http(s) link.";
            return null;
        }

        // The URLs end up in <img src> / <video src> on the Home page, so only allow web links
        // (uploads come back as https://api.snekart.in/api/uploads/…) — never javascript:, data: etc.
        private static bool IsSafeMediaUrl(string? url)
        {
            if (string.IsNullOrWhiteSpace(url)) return true;
            var u = url.Trim();
            if (u.Length > MaxUrlLength) return false;
            if (u.StartsWith("/api/uploads/", StringComparison.Ordinal)) return true;
            return Uri.TryCreate(u, UriKind.Absolute, out var parsed) &&
                   (parsed.Scheme == Uri.UriSchemeHttps || parsed.Scheme == Uri.UriSchemeHttp);
        }

        private static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();

        private static Testimonial Map(TestimonialRequest req, Testimonial t)
        {
            t.CustomerName = req.CustomerName.Trim();
            t.Location     = Clean(req.Location);
            t.Quote        = req.Quote.Trim();
            t.Image        = Clean(req.Image);
            t.Video        = Clean(req.Video);
            t.IsPublished  = req.IsPublished;
            t.SortOrder    = req.SortOrder;
            return t;
        }
    }
}
