namespace SnekartApi.DTOs
{
    // Sent by the public /corporate form.
    public class EnquiryRequest
    {
        public string Name { get; set; } = "";
        public string? Company { get; set; }
        public string Phone { get; set; } = "";
        public string Email { get; set; } = "";
        public int Quantity { get; set; }
        public string? Budget { get; set; }
        public string? Occasion { get; set; }
        public DateTime? DeliveryDate { get; set; }
        public string? Message { get; set; }

        // Spam trap: the form hides this field from people, so only bots fill it in.
        public string? Website { get; set; }
    }

    // Sent by Admin → Enquiries when following up.
    public class EnquiryUpdateRequest
    {
        public string Status { get; set; } = "";
        public string? Notes { get; set; }
    }
}
