using System.Net.Mail;
using SnekartApi.DTOs;
using SnekartApi.Models;
using SnekartApi.Repositories;

namespace SnekartApi.Services
{
    public class EnquiryService : IEnquiryService
    {
        // The follow-up stages shown in Admin → Enquiries.
        public static readonly string[] Statuses = ["New", "Contacted", "Quote sent", "Won", "Lost"];

        private const int MaxNameLength = 100;
        private const int MaxCompanyLength = 150;
        private const int MaxEmailLength = 200;
        private const int MaxChoiceLength = 50;
        private const int MaxOccasionLength = 100;
        private const int MaxMessageLength = 2000;
        private const int MaxNotesLength = 5000;
        private const int MaxQuantity = 100_000;

        private readonly IEnquiryRepository _repo;
        private readonly IEmailService _email;
        private readonly ILogger<EnquiryService> _logger;

        public EnquiryService(IEnquiryRepository repo, IEmailService email, ILogger<EnquiryService> logger)
        {
            _repo = repo;
            _email = email;
            _logger = logger;
        }

        public Task<List<Enquiry>> GetAllAsync() => _repo.GetAllAsync();

        public async Task<EnquiryResult> SubmitAsync(EnquiryRequest req)
        {
            const string thanks = "Thank you! We've received your enquiry and will get back to you within one working day.";

            // A bot filled in the hidden field: pretend it worked, but don't save or email anything.
            if (!string.IsNullOrWhiteSpace(req.Website))
                return new EnquiryResult { Success = true, Message = thanks };

            var error = Validate(req);
            if (error != null) return new EnquiryResult { Success = false, Message = error };

            Enquiry saved;
            try
            {
                saved = await _repo.AddAsync(new Enquiry
                {
                    Name         = req.Name.Trim(),
                    Company      = Clean(req.Company),
                    Phone        = req.Phone.Trim(),
                    Email        = req.Email.Trim(),
                    Quantity     = req.Quantity,
                    Budget       = Clean(req.Budget),
                    Occasion     = Clean(req.Occasion),
                    DeliveryDate = req.DeliveryDate?.Date,
                    Message      = Clean(req.Message),
                    CreatedAt    = DateTime.UtcNow,
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to save enquiry from {Email}", req.Email);
                return new EnquiryResult { Success = false, Message = "Sorry, we couldn't send your enquiry. Please try again, or email us at team@snekart.in." };
            }

            // The enquiry is already saved, so a failed email never fails the request.
            await _email.SendEnquiryNotificationAsync(saved);

            return new EnquiryResult { Success = true, Message = thanks };
        }

        public async Task<EnquiryResult> UpdateAsync(int id, EnquiryUpdateRequest req)
        {
            if (!Statuses.Contains(req.Status))
                return new EnquiryResult { Success = false, Message = $"Status must be one of: {string.Join(", ", Statuses)}." };
            if ((req.Notes?.Length ?? 0) > MaxNotesLength)
                return new EnquiryResult { Success = false, Message = $"Notes can be at most {MaxNotesLength} characters." };

            try
            {
                var updated = await _repo.UpdateAsync(id, req.Status, Clean(req.Notes));
                if (!updated) return new EnquiryResult { Success = false, NotFound = true, Message = "Enquiry not found." };
                return new EnquiryResult { Success = true, Message = "Enquiry updated." };
            }
            catch (Exception)
            {
                return new EnquiryResult { Success = false, Message = "Failed to update enquiry. Please try again." };
            }
        }

        public async Task<EnquiryResult> DeleteAsync(int id)
        {
            try
            {
                var deleted = await _repo.DeleteAsync(id);
                if (!deleted) return new EnquiryResult { Success = false, NotFound = true, Message = "Enquiry not found." };
                return new EnquiryResult { Success = true, Message = "Enquiry deleted." };
            }
            catch (Exception)
            {
                return new EnquiryResult { Success = false, Message = "Failed to delete enquiry. Please try again." };
            }
        }

        private static string? Validate(EnquiryRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.Name)) return "Please enter your name.";
            if (req.Name.Trim().Length > MaxNameLength) return $"Name can be at most {MaxNameLength} characters.";
            if ((req.Company?.Trim().Length ?? 0) > MaxCompanyLength) return $"Company name can be at most {MaxCompanyLength} characters.";
            if (!IsValidPhone(req.Phone)) return "Please enter a valid phone number.";
            if (!IsValidEmail(req.Email)) return "Please enter a valid email address.";
            if (req.Quantity < 1) return "Please enter how many hampers you need.";
            if (req.Quantity > MaxQuantity) return "For orders this large, please email us at team@snekart.in.";
            if ((req.Budget?.Trim().Length ?? 0) > MaxChoiceLength) return "Please choose a budget from the list.";
            if ((req.Occasion?.Trim().Length ?? 0) > MaxOccasionLength) return "Please choose an occasion from the list.";
            if ((req.Message?.Trim().Length ?? 0) > MaxMessageLength) return $"Message can be at most {MaxMessageLength} characters.";
            // Compared with India's date: the site serves Lucknow, and "today" there may already be tomorrow in UTC.
            if (req.DeliveryDate is { } date && date.Date < IndiaToday()) return "The delivery date can't be in the past.";
            return null;
        }

        // 10–15 digits once spaces, dashes, brackets and a leading + are removed (covers +91 98765 43210).
        private static bool IsValidPhone(string? phone)
        {
            if (string.IsNullOrWhiteSpace(phone)) return false;
            var p = phone.Trim();
            if (p.Length > 20) return false;
            if (p.StartsWith('+')) p = p[1..];
            var digits = p.Where(c => !" -()".Contains(c)).ToArray();
            return digits.Length is >= 10 and <= 15 && digits.All(char.IsAsciiDigit);
        }

        private static bool IsValidEmail(string? email)
        {
            if (string.IsNullOrWhiteSpace(email) || email.Trim().Length > MaxEmailLength) return false;
            try { _ = new MailAddress(email.Trim()); return true; }
            catch { return false; }
        }

        private static DateTime IndiaToday() => DateTime.UtcNow.AddHours(5.5).Date;

        private static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();
    }
}
