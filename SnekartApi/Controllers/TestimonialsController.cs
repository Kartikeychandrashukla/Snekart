using Microsoft.AspNetCore.Mvc;
using SnekartApi.DTOs;
using SnekartApi.Middleware;
using SnekartApi.Services;

namespace SnekartApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestimonialsController(ITestimonialService service) : ControllerBase
    {
        private readonly ITestimonialService _service = service;

        // Public site: published testimonials only. Admin (verified session): all of them.
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var isAdmin = HttpContext.Items["IsAdmin"] is true;
            return Ok(await _service.GetAllAsync(publishedOnly: !isAdmin));
        }

        [HttpPost]
        [RequireAdminSession]
        public async Task<IActionResult> Create([FromBody] TestimonialRequest req)
        {
            var result = await _service.CreateAsync(req);
            if (!result.Success) return BadRequest(new { message = result.Message });
            return Ok(new { message = result.Message, testimonial = result.Testimonial });
        }

        [HttpPut("{id}")]
        [RequireAdminSession]
        public async Task<IActionResult> Update(int id, [FromBody] TestimonialRequest req)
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
