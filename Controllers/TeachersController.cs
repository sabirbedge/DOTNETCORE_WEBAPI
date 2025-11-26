using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebCrudApp.Data;
using WebCrudApp.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

// Define the route template for this controller (e.g., /api/Teachers)
[Route("api/[controller]")]
[ApiController] // Applies API behavior conventions (like automatic 400 response on bad model state)
public class TeachersApiController : ControllerBase // Inherit from ControllerBase for API controllers
{
    private readonly AppDbContext _context;

    public TeachersApiController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/Teachers
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Teacher>>> GetTeachers()
    {
        // Returns 200 OK with the list of teachers
        return await _context.Teachers.ToListAsync();
    }

    // GET: api/Teachers/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Teacher>> GetTeacher(int id)
    {
        var teacher = await _context.Teachers.FindAsync(id);

        if (teacher == null)
        {
            // Returns 404 Not Found
            return NotFound();
        }

        // Returns 200 OK with the teacher object
        return teacher;
    }

    // PUT: api/Teachers/5
    // Updates an existing teacher. Returns 204 No Content on success.
    [HttpPut("{id}")]
    public async Task<IActionResult> PutTeacher(int id, Teacher teacher)
    {
        // Ensure the ID in the route matches the ID in the body
        if (id != teacher.Id)
        {
            // Returns 400 Bad Request
            return BadRequest();
        }

        // Mark the entity as modified
        _context.Entry(teacher).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!TeacherExists(id))
            {
                // Returns 404 Not Found if the teacher no longer exists
                return NotFound();
            }
            else
            {
                throw;
            }
        }

        // Returns 204 No Content (standard for successful PUT)
        return NoContent();
    }

    // POST: api/Teachers
    // Creates a new teacher. Returns 201 CreatedAtAction on success.
    [HttpPost]
    public async Task<ActionResult<Teacher>> PostTeacher(Teacher teacher)
    {
        // Model validation is handled automatically by [ApiController]
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState); // Returns 400 Bad Request
        }

        _context.Teachers.Add(teacher);
        await _context.SaveChangesAsync();

        // Returns 201 Created and includes a Location header pointing to the new resource
        return CreatedAtAction(nameof(GetTeacher), new { id = teacher.Id }, teacher);
    }

    // DELETE: api/Teachers/5
    // Deletes a teacher. Returns 204 No Content on success.
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTeacher(int id)
    {
        var teacher = await _context.Teachers.FindAsync(id);
        if (teacher == null)
        {
            // Returns 404 Not Found
            return NotFound();
        }

        _context.Teachers.Remove(teacher);
        await _context.SaveChangesAsync();

        // Returns 204 No Content (standard for successful DELETE)
        return NoContent();
    }

    private bool TeacherExists(int id)
    {
        return _context.Teachers.Any(e => e.Id == id);
    }
}