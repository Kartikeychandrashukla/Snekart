using SnekartApi.DTOs;
using SnekartApi.Models;
using SnekartApi.Repositories;

namespace SnekartApi.Services
{
    public class HomeSlideService : IHomeSlideService
    {
        public const int SlotCount = 6;

        private const int MaxUrlLength = 1000;
        private const int MaxCaptionLength = 100;
        private const int MaxLinkLength = 300;
        private const int MaxLinkTextLength = 40;

        private readonly IHomeSlideRepository _repo;

        public HomeSlideService(IHomeSlideRepository repo)
        {
            _repo = repo;
        }

        public Task<List<HomeSlide>> GetAllAsync() => _repo.GetAllAsync();

        public async Task<HomeSlideResult> SaveAsync(int slot, HomeSlideRequest req)
        {
            var error = Validate(slot, req);
            if (error != null) return new HomeSlideResult { Success = false, Message = error };

            try
            {
                await _repo.SaveAsync(new HomeSlide
                {
                    Slot     = slot,
                    Video    = req.Video.Trim(),
                    Poster   = Clean(req.Poster),
                    Caption  = Clean(req.Caption),
                    LinkUrl  = Clean(req.LinkUrl),
                    LinkText = Clean(req.LinkText),
                });
                return new HomeSlideResult { Success = true, Message = $"Slide {slot} saved." };
            }
            catch (Exception)
            {
                return new HomeSlideResult { Success = false, Message = "Failed to save the slide. Please try again." };
            }
        }

        public async Task<HomeSlideResult> DeleteAsync(int slot)
        {
            if (slot < 1 || slot > SlotCount)
                return new HomeSlideResult { Success = false, NotFound = true, Message = "Slide not found." };
            try
            {
                var deleted = await _repo.DeleteAsync(slot);
                if (!deleted) return new HomeSlideResult { Success = false, NotFound = true, Message = "That slide is already empty." };
                return new HomeSlideResult { Success = true, Message = $"Slide {slot} removed." };
            }
            catch (Exception)
            {
                return new HomeSlideResult { Success = false, Message = "Failed to remove the slide. Please try again." };
            }
        }

        private static string? Validate(int slot, HomeSlideRequest req)
        {
            if (slot < 1 || slot > SlotCount) return $"Slide number must be between 1 and {SlotCount}.";
            if (string.IsNullOrWhiteSpace(req.Video)) return "Please upload a video for this slide.";
            if (!IsSafeMediaUrl(req.Video)) return "Video must be an uploaded video or an http(s) link.";
            if (!IsSafeMediaUrl(req.Poster)) return "Cover image must be an uploaded image or an http(s) link.";
            if ((req.Caption?.Trim().Length ?? 0) > MaxCaptionLength) return $"Caption can be at most {MaxCaptionLength} characters.";
            if ((req.LinkText?.Trim().Length ?? 0) > MaxLinkTextLength) return $"Button text can be at most {MaxLinkTextLength} characters.";
            if (!IsSafeLink(req.LinkUrl)) return "Link must be a page on this site (starting with /) or an http(s) address.";
            return null;
        }

        // These end up in <video src> / <img src> on the Home page: only web links, never javascript: etc.
        private static bool IsSafeMediaUrl(string? url)
        {
            if (string.IsNullOrWhiteSpace(url)) return true;
            var u = url.Trim();
            if (u.Length > MaxUrlLength) return false;
            if (u.StartsWith("/api/uploads/", StringComparison.Ordinal)) return true;
            return Uri.TryCreate(u, UriKind.Absolute, out var parsed) &&
                   (parsed.Scheme == Uri.UriSchemeHttps || parsed.Scheme == Uri.UriSchemeHttp);
        }

        // The slide's button: a page on this site ("/shop/…") or a full http(s) address.
        private static bool IsSafeLink(string? url)
        {
            if (string.IsNullOrWhiteSpace(url)) return true;
            var u = url.Trim();
            if (u.Length > MaxLinkLength) return false;
            if (u.StartsWith('/') && !u.StartsWith("//", StringComparison.Ordinal) && !u.Contains('\\')) return true;
            return Uri.TryCreate(u, UriKind.Absolute, out var parsed) &&
                   (parsed.Scheme == Uri.UriSchemeHttps || parsed.Scheme == Uri.UriSchemeHttp);
        }

        private static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();
    }
}
