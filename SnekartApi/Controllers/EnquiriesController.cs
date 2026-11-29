using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SnekartApi.DTOs;
using SnekartApi.Middleware;
using SnekartApi.Services;

namespace SnekartApi.Controllers
{
    // Corporate / bulk enquiries. Anyone can send one from /corporate; only admins can see them.
    [ApiController]
    [Route("api/enquiries")]
    public class EnquiriesController(IEnquiryService service) : ControllerBase
    {
        private readonly IEnquiryService _service = service;

        [HttpPost]
        [EnableRateLimiting("enquiry")]
        public async Task<IActionResult> Submit([FromBody] EnquiryRequest req)
        {
            var result = await _service.SubmitAsync(req);
            if (!result.Success) return BadRequest(new { message = result.Message });
            return Ok(new { message = result.Message });
        }

        [HttpGet]
        [RequireAdminSession]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpPut("{id}")]
        [RequireAdminSession]
        public async Task<IActionResult> Update(int id, [FromBody] EnquiryUpdateRequest req)
        {
            var result = await _service.UpdateAsync(id, req);
            if (result.NotFound) return NotFound(new { message = result.Message });
            if (!result.Success) return BadRequest(new { message = result.Message });
            return Ok(new { message = result.Message });
        }

        [HttpDelete("{id}")]
        [RequireAdminSession]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _service.DeleteAsync(id);
            if (result.NotFound) return NotFound(new { message = result.Message });
            if (!result.Success) return BadRequest(new { message = result.Message });
            return Ok(new { message = result.Message });
        }
    }
}
