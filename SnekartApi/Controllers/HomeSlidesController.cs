using Microsoft.AspNetCore.Mvc;
using SnekartApi.DTOs;
using SnekartApi.Middleware;
using SnekartApi.Services;

namespace SnekartApi.Controllers
{
    // The 6 video slides on the Home page. Anyone can read them; only admins can change them.
    [ApiController]
    [Route("api/homeslides")]
    public class HomeSlidesController(IHomeSlideService service) : ControllerBase
    {
        private readonly IHomeSlideService _service = service;

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        // Creates or replaces slide {slot} (1–6).
        [HttpPut("{slot}")]
        [RequireAdminSession]
        public async Task<IActionResult> Save(int slot, [FromBody] HomeSlideRequest req)
        {
            var result = await _service.SaveAsync(slot, req);
            if (!result.Success) return BadRequest(new { message = result.Message });
            return Ok(new { message = result.Message });
        }

        [HttpDelete("{slot}")]
        [RequireAdminSession]
        public async Task<IActionResult> Delete(int slot)
        {
            var result = await _service.DeleteAsync(slot);
            if (result.NotFound) return NotFound(new { message = result.Message });
            if (!result.Success) return BadRequest(new { message = result.Message });
            return Ok(new { message = result.Message });
        }
    }
}
