using Microsoft.AspNetCore.Mvc;
using SnekartApi.DTOs;
using SnekartApi.Middleware;
using SnekartApi.Services;

namespace SnekartApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TiersController(ITierService service) : ControllerBase
    {
        private readonly ITierService _service = service;

        // Public: the site needs names and badge colours.
        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpPost]
        [RequireAdminSession]
        public async Task<IActionResult> Create([FromBody] TierRequest req)
        {
            var result = await _service.CreateAsync(req);
            if (!result.Success) return BadRequest(new { message = result.Message });
            return Ok(new { message = result.Message, tier = result.Tier });
        }

        [HttpPut("{id}")]
        [RequireAdminSession]
        public async Task<IActionResult> Update(int id, [FromBody] TierRequest req)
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
