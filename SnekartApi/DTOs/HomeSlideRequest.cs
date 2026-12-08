namespace SnekartApi.DTOs
{
    // Sent by Admin → Home Videos to set one slide. The slot (1–6) is in the URL.
    public class HomeSlideRequest
    {
        public string Video { get; set; } = "";
        public string? Poster { get; set; }
        public string? Caption { get; set; }
        public string? LinkUrl { get; set; }
        public string? LinkText { get; set; }
    }
}
