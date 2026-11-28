namespace SnekartApi.Models
{
    // A product price level ("Starter Kit", "Core Kit" …), managed in Admin → Tiers.
    // products.tier holds the tier's Id; products.tierlabel keeps a copy of its Name.
    public class Tier
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public decimal? PriceMin { get; set; }
        public decimal? PriceMax { get; set; }
        public string Color { get; set; } = "taupe";
        public int SortOrder { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
