namespace SnekartApi.Models
{
    // One of the 6 video slides on the Home page (Admin → Home Videos). Slot = its position, 1–6.
    public class HomeSlide
    {
        public int Slot { get; set; }
        public string Video { get; set; } = "";
        public string? Poster { get; set; }
        public string? Caption { get; set; }
        public string? LinkUrl { get; set; }
        public string? LinkText { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
