using System.Text.RegularExpressions;
using SnekartApi.DTOs;
using SnekartApi.Models;
using SnekartApi.Repositories;

namespace SnekartApi.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _repo;

        private static readonly HashSet<string> ValidTypes = new(StringComparer.OrdinalIgnoreCase)
        {
            // "Emotion" was removed (2026-11): products are only tagged by festival and occasion.
            "Festival", "Occasion",
        };

        public CategoryService(ICategoryRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<Category>> GetByTypeAsync(string type)
        {
            if (!ValidTypes.Contains(type)) return new List<Category>();
            return await _repo.GetByTypeAsync(type);
        }

        public async Task<CategoryResult> CreateAsync(CategoryRequest req)
        {
            if (!ValidTypes.Contains(req.Type))
                return new CategoryResult { Success = false, Message = "Type must be Festival or Occasion." };

            if (string.IsNullOrWhiteSpace(req.Name))
                return new CategoryResult { Success = false, Message = "Name is required." };

            try
            {
                var category = new Category
                {
                    Type      = req.Type,
                    Name      = req.Name.Trim(),
                    Slug      = Slugify(req.Name),
                    CreatedAt = DateTime.UtcNow,
                };

                await _repo.AddAsync(category);
                return new CategoryResult { Success = true, Message = "Category added successfully.", Category = category };
            }
            catch (Exception)
            {
                return new CategoryResult { Success = false, Message = "Failed to save category. Please try again." };
            }
        }

        public async Task<CategoryResult> UpdateAsync(int id, CategoryRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.Name))
                return new CategoryResult { Success = false, Message = "Name is required." };

            try
            {
                var updated = await _repo.UpdateAsync(id, req.Name.Trim());
                if (!updated)
                    return new CategoryResult { Success = false, NotFound = true, Message = "Category not found." };

                return new CategoryResult { Success = true, Message = "Category updated successfully." };
            }
            catch (Exception)
            {
                return new CategoryResult { Success = false, Message = "Failed to update category. Please try again." };
            }
        }

        public async Task<CategoryResult> UpdateContentAsync(int id, CategoryContent? content)
        {
            try
            {
                var updated = await _repo.UpdateContentAsync(id, Normalize(content));
                if (!updated)
                    return new CategoryResult { Success = false, NotFound = true, Message = "Category not found." };

                return new CategoryResult { Success = true, Message = "Page content saved." };
            }
            catch (Exception)
            {
                return new CategoryResult { Success = false, Message = "Failed to save page content. Please try again." };
            }
        }

        // Trims every field and drops blank sections/FAQs; if nothing is left, returns null so the
        // page falls back to its auto-generated text instead of rendering empty blocks.
        private static CategoryContent? Normalize(CategoryContent? content)
        {
            if (content == null) return null;

            static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();

            var normalized = new CategoryContent
            {
                SeoTitle    = Clean(content.SeoTitle),
                Description = Clean(content.Description),
                Heading     = Clean(content.Heading),
                Intro       = Clean(content.Intro),
                Sections    = content.Sections
                    .Where(s => !string.IsNullOrWhiteSpace(s.Title) || !string.IsNullOrWhiteSpace(s.Body))
                    .Select(s => new CategorySection { Title = s.Title.Trim(), Body = s.Body.Trim() })
                    .ToList(),
                Faqs        = content.Faqs
                    .Where(f => !string.IsNullOrWhiteSpace(f.Q) && !string.IsNullOrWhiteSpace(f.A))
                    .Select(f => new CategoryFaq { Q = f.Q.Trim(), A = f.A.Trim() })
                    .ToList(),
            };

            var isEmpty = normalized.SeoTitle == null && normalized.Description == null
                && normalized.Heading == null && normalized.Intro == null
                && normalized.Sections.Count == 0 && normalized.Faqs.Count == 0;

            return isEmpty ? null : normalized;
        }

        public async Task<CategoryResult> DeleteAsync(int id)
        {
            try
            {
                var outcome = await _repo.DeleteAsync(id);

                return outcome switch
                {
                    CategoryDeleteOutcome.NotFound => new CategoryResult { Success = false, NotFound = true, Message = "Category not found." },
                    CategoryDeleteOutcome.InUse => new CategoryResult { Success = false, Message = "This category is still assigned to one or more products — remove it from those products first." },
                    _ => new CategoryResult { Success = true, Message = "Category deleted successfully." },
                };
            }
            catch (Exception)
            {
                return new CategoryResult { Success = false, Message = "Failed to delete category. Please try again." };
            }
        }

        private static string Slugify(string value)
        {
            var slug = value.Trim().ToLowerInvariant();
            slug = Regex.Replace(slug, @"[^a-z0-9\s-]", "");
            slug = Regex.Replace(slug, @"[\s-]+", "-").Trim('-');
            return slug;
        }
    }
}
