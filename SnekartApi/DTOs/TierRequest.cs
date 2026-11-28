namespace SnekartApi.DTOs
{
    public class TierRequest
    {
        public string Name { get; set; } = "";
        public decimal? PriceMin { get; set; }
        public decimal? PriceMax { get; set; }
        public string Color { get; set; } = "taupe";
        public int SortOrder { get; set; }
    }
}
