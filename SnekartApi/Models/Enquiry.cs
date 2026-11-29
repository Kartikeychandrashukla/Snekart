namespace SnekartApi.Models
{
    // A corporate / bulk enquiry sent from the /corporate page, followed up in Admin → Enquiries.
    public class Enquiry
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public string? Company { get; set; }
        public string Phone { get; set; } = "";
        public string Email { get; set; } = "";
        public int Quantity { get; set; }
        public string? Budget { get; set; }
        public string? Occasion { get; set; }
        public DateTime? DeliveryDate { get; set; }
        public string? Message { get; set; }
        public string Status { get; set; } = "New";
        public string? Notes { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
