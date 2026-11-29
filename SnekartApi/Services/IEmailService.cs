using SnekartApi.Models;

namespace SnekartApi.Services
{
    public interface IEmailService
    {
        Task SendOrderPlacedEmailsAsync(Order order);

        Task SendNewPostNotificationAsync(BlogPost post, List<NewsletterSubscriber> subscribers);

        // Tells the admin (AdminNotificationEmail) about a new corporate / bulk enquiry.
        Task SendEnquiryNotificationAsync(Enquiry enquiry);

    }
}
