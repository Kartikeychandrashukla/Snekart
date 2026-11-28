using SnekartApi.DTOs;
using SnekartApi.Models;
using SnekartApi.Repositories;

namespace SnekartApi.Services
{
    public class TierService : ITierService
    {
        // Badge colours an admin can pick — the site's own palette (tailwind.config.js). Keep in
        // sync with TIER_COLORS in app/src/utils/tiers.js.
        public static readonly HashSet<string> Colors = new(StringComparer.Ordinal)
        {
            "warm", "sage", "forest", "peach", "lavender", "dusty", "blush", "marigold", "taupe",
        };

        private readonly ITierRepository _repo;

        public TierService(ITierRepository repo)
        {
            _repo = repo;
        }

        public Task<List<Tier>> GetAllAsync() => _repo.GetAllAsync();

        public async Task<TierResult> CreateAsync(TierRequest req)
        {
            var error = await ValidateAsync(req, id: null);
            if (error != null) return new TierResult { Success = false, Message = error };

            try
            {
                var created = await _repo.AddAsync(Map(req, new Tier { CreatedAt = DateTime.UtcNow }));
                return new TierResult { Success = true, Message = "Tier added.", Tier = created };
            }
            catch (Exception)
            {
                return new TierResult { Success = false, Message = "Failed to add tier. Please try again." };
            }
        }

        public async Task<TierResult> UpdateAsync(int id, TierRequest req)
        {
            var error = await ValidateAsync(req, id);
            if (error != null) return new TierResult { Success = false, Message = error };

            try
            {
                var updated = await _repo.UpdateAsync(Map(req, new Tier { Id = id }));
                if (!updated) return new TierResult { Success = false, NotFound = true, Message = "Tier not found." };
                return new TierResult { Success = true, Message = "Tier updated." };
            }
            catch (Exception)
            {
                return new TierResult { Success = false, Message = "Failed to update tier. Please try again." };
            }
        }

        public async Task<TierResult> DeleteAsync(int id)
        {
            try
            {
                return await _repo.DeleteAsync(id) switch
                {
                    TierDeleteOutcome.NotFound => new TierResult { Success = false, NotFound = true, Message = "Tier not found." },
                    TierDeleteOutcome.InUse => new TierResult { Success = false, Message = "This tier is still used by one or more products — move those products to another tier first." },
                    _ => new TierResult { Success = true, Message = "Tier deleted." },
                };
            }
            catch (Exception)
            {
                return new TierResult { Success = false, Message = "Failed to delete tier. Please try again." };
            }
        }

        private async Task<string?> ValidateAsync(TierRequest req, int? id)
        {
            var name = req.Name?.Trim() ?? "";
            if (name.Length == 0) return "Tier name is required.";
            if (name.Length > 100) return "Tier name can be at most 100 characters.";
            if (!Colors.Contains(req.Color ?? "")) return "Pick one of the badge colours.";
            if (req.PriceMin < 0 || req.PriceMax < 0) return "Prices can't be negative.";
            if (req.PriceMin is { } min && req.PriceMax is { } max && min > max) return "The lowest price must not be above the highest price.";

            var existing = await _repo.GetAllAsync();
            if (existing.Any(t => t.Id != id && string.Equals(t.Name.Trim(), name, StringComparison.OrdinalIgnoreCase)))
                return "Another tier already has this name.";
            return null;
        }

        private static Tier Map(TierRequest req, Tier t)
        {
            t.Name = req.Name.Trim();
            t.PriceMin = req.PriceMin;
            t.PriceMax = req.PriceMax;
            t.Color = req.Color;
            t.SortOrder = req.SortOrder;
            return t;
        }
    }
}
