namespace SnekartApi.Models
{
    // A customer review shown on the Home page, managed in Admin → Testimonials.
    public class Testimonial
    {
        public int Id { get; set; }
        public string CustomerName { get; set; } = "";
        public string? Location { get; set; }
        public string Quote { get; set; } = "";
        public string? Image { get; set; }
        public string? Video { get; set; }
        public bool IsPublished { get; set; } = true;
        public int SortOrder { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
