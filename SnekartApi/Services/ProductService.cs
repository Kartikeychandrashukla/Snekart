using System.Text.RegularExpressions;
using SnekartApi.DTOs;
using SnekartApi.Models;
using SnekartApi.Repositories;

namespace SnekartApi.Services
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _repo;
        private readonly ITierRepository _tiers;

        public ProductService(IProductRepository repo, ITierRepository tiers)
        {
            _repo = repo;
            _tiers = tiers;
        }

        // Tiers live in the database (Admin → Tiers). The product keeps a copy of the tier's name.
        private async Task<string?> TierLabelAsync(int tierId) =>
            (await _tiers.GetAllAsync()).FirstOrDefault(t => t.Id == tierId)?.Name;

        public async Task<List<Product>> GetAllProductsAsync()
        {
            return await _repo.GetAllAsync();
        }

        public async Task<Product?> GetProductBySlugAsync(string slug)
        {
            return await _repo.GetBySlugAsync(slug);
        }

        public async Task<ProductResult> CreateProductAsync(ProductRequest req)
        {
            var tierLabel = await TierLabelAsync(req.Tier);
            if (tierLabel == null)
                return new ProductResult { Success = false, Message = "Choose a tier for this product." };

            try
            {
                var product = MapToProduct(req, tierLabel);
                await _repo.AddAsync(product);
                return new ProductResult { Success = true, Message = "Product added successfully.", Product = product };
            }
            catch (Exception)
            {
                return new ProductResult { Success = false, Message = "Failed to save product. Please try again." };
            }
        }

        public async Task<ProductResult> UpdateProductAsync(int id, ProductRequest req)
        {
            var tierLabel = await TierLabelAsync(req.Tier);
            if (tierLabel == null)
                return new ProductResult { Success = false, Message = "Choose a tier for this product." };

            try
            {
                var product = MapToProduct(req, tierLabel);
                var updated = await _repo.UpdateAsync(id, product);
                if (!updated)
                    return new ProductResult { Success = false, NotFound = true, Message = "Product not found." };

                return new ProductResult { Success = true, Message = "Product updated successfully." };
            }
            catch (Exception)
            {
                return new ProductResult { Success = false, Message = "Failed to update product. Please try again." };
            }
        }

        public async Task<ProductResult> DeleteProductAsync(int id)
        {
            try
            {
                var deleted = await _repo.DeleteAsync(id);
                if (!deleted)
                    return new ProductResult { Success = false, NotFound = true, Message = "Product not found." };

                return new ProductResult { Success = true, Message = "Product deleted successfully." };
            }
            catch (Exception)
            {
                return new ProductResult { Success = false, Message = "Failed to delete product. Please try again." };
            }
        }

        private static Product MapToProduct(ProductRequest req, string tierLabel)
        {
            return new Product
            {
                Tier        = req.Tier,
                TierLabel   = tierLabel,
                Name        = req.Name,
                Slug        = string.IsNullOrWhiteSpace(req.Slug) ? Slugify(req.Name) : Slugify(req.Slug),
                Emotion     = new(), // emotions are no longer used; the DB column stays, always empty
                Festival    = req.Festival,
                Occasion    = req.Occasion,
                Price       = req.Price,
                CostPrice   = req.CostPrice,
                Description = req.Description,
                Items       = req.Items,
                Image       = req.Image,
                Images      = req.Images,
                Specifications = req.Specifications,
                SellerName  = string.IsNullOrWhiteSpace(req.SellerName) ? "Snekart" : req.SellerName,
                SellerRating = req.SellerRating,
                Badge       = string.IsNullOrWhiteSpace(req.Badge) ? null : req.Badge,
                InStock     = req.InStock,
            };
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
