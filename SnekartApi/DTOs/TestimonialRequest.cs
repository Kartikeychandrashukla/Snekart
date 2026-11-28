namespace SnekartApi.DTOs
{
    public class TestimonialRequest
    {
        public string CustomerName { get; set; } = "";
        public string? Location { get; set; }
        public string Quote { get; set; } = "";
        public string? Image { get; set; }
        public string? Video { get; set; }
        public bool IsPublished { get; set; } = true;
        public int SortOrder { get; set; }
    }
}
