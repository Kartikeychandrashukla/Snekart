using System.Threading.RateLimiting;
using SnekartApi.Data;
using SnekartApi.Middleware;
using SnekartApi.Models;
using SnekartApi.Repositories;
using SnekartApi.Services;


var builder = WebApplication.CreateBuilder(args);

var port = Environment.GetEnvironmentVariable("PORT") ?? "5084";
builder.WebHost.UseUrls($"http://0.0.0.0:{port}");


var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

// Dapper has no DbContext and Postgres has no built-in migration runner the app can call —
// repositories ask this factory for a plain ADO.NET connection per call, and the schema/
// functions are created out-of-band by running the scripts in Database/ against the database
// directly (Database/Tables.sql, then everything under Database/Procedures/).
builder.Services.AddScoped<IDbConnectionFactory>(_ => new NpgsqlConnectionFactory(connectionString!));
Dapper.SqlMapper.AddTypeHandler(new StringListTypeHandler());
Dapper.SqlMapper.AddTypeHandler(new IntListTypeHandler());
Dapper.SqlMapper.AddTypeHandler(new CategoryContentTypeHandler());

builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IAuthRepository, AuthRepository>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IBlogPostRepository, BlogPostRepository>();
builder.Services.AddScoped<IBlogPostService, BlogPostService>();
builder.Services.AddScoped<IReviewRepository, ReviewRepository>();
builder.Services.AddScoped<IReviewService, ReviewService>();
builder.Services.AddScoped<INewsletterRepository,NewsletterRepository>();
builder.Services.AddScoped<INewsletterService,NewsletterService>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<ITestimonialRepository, TestimonialRepository>();
builder.Services.AddScoped<ITestimonialService, TestimonialService>();
builder.Services.AddScoped<ITierRepository, TierRepository>();
builder.Services.AddScoped<ITierService, TierService>();
builder.Services.AddScoped<IEnquiryRepository, EnquiryRepository>();
builder.Services.AddScoped<IEnquiryService, EnquiryService>();
builder.Services.AddScoped<IHomeSlideRepository, HomeSlideRepository>();
builder.Services.AddScoped<IHomeSlideService, HomeSlideService>();
// Holds resized image thumbnails and recently watched videos (see UploadsController.GetImage
// and GetVideo). Sizes are in bytes, so this caps the cache at ~120 MB; when full, the least
// recently used entries are dropped.
builder.Services.AddMemoryCache(o => o.SizeLimit = 120 * 1024 * 1024);
builder.Services.AddHttpClient<IEmailService, EmailService>(client =>
    client.BaseAddress = new Uri("https://api.resend.com/"));
builder.Services.AddHttpClient<IPaymentService, PaymentService>(client =>
    client.BaseAddress = new Uri("https://api.razorpay.com/v1/"));

// Rebuilds the pre-rendered frontend after product/blog/category changes (debounced) — see
// Services/DeployHookService.cs. One instance serves as both the hosted loop and the trigger.
builder.Services.AddHttpClient();
builder.Services.AddSingleton<DeployHookService>();
builder.Services.AddSingleton<IDeployHookTrigger>(sp => sp.GetRequiredService<DeployHookService>());
builder.Services.AddHostedService(sp => sp.GetRequiredService<DeployHookService>());

var allowedOrigins = (builder.Configuration["FrontendUrl"] ?? "http://localhost:5173")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactApp", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

// Throttles brute-force password guessing and email-enumeration sweeps against
// /api/auth/register and /api/auth/login (which now also gates admin access)
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("auth", httpContext => RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        factory: _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 5,
            Window      = TimeSpan.FromMinutes(1),
            QueueLimit  = 0,
        }));

    // Stops a bot flooding Admin → Enquiries (and the admin's inbox) from the public /corporate form.
    // Render sits in front of the API, so the visitor's own IP is the last X-Forwarded-For entry
    // (the one Render adds); RemoteIpAddress would be Render's proxy, shared by every visitor.
    options.AddPolicy("enquiry", httpContext =>
    {
        var forwarded = httpContext.Request.Headers["X-Forwarded-For"].ToString();
        var clientIp = forwarded.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).LastOrDefault()
                       ?? httpContext.Connection.RemoteIpAddress?.ToString()
                       ?? "unknown";
        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: clientIp,
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window      = TimeSpan.FromMinutes(10),
                QueueLimit  = 0,
            });
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(o =>
        o.JsonSerializerOptions.ReferenceHandler =
            System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles);

var app = builder.Build();

// Schema + functions are expected to already exist (created via the scripts in Database/) —
// there's no EF-style db.Database.Migrate() equivalent here.
using (var scope = app.Services.CreateScope())
{
    var authRepository = scope.ServiceProvider.GetRequiredService<IAuthRepository>();

    // Categories are NOT seeded here any more. This used to re-insert the full starter list
    // (Emotions, Festivals, Occasions) whenever no Emotion category existed — so once the
    // Emotions were deleted, the next startup tried to re-add "Diwali", "Wedding" … which
    // already existed, hit the unique (type, slug) index and crashed the API. Categories are
    // managed in Admin → Categories; an empty type just means empty.

    // Products and blog posts are NOT re-seeded here on purpose — this used to run "if the
    // table is empty, refill it with demo data" on every startup, which meant deleting every
    // product/post through the admin dashboard never actually stuck: the next restart saw an
    // empty table and silently put the demo catalog right back. Now that products/posts are
    // managed for real, an empty table just means empty — run Data/ProductSeedData.cs and
    // Data/BlogSeedData.cs manually (e.g. via a one-off script) if you ever want the demo
    // catalog back for testing.

    // Original EF check was "any customer at admin level" — narrowed here to this specific
    // seed email since the Dapper repositories don't expose a generic "any admin" lookup.
    var existingAdmin = await authRepository.GetByEmailAsync("admin@snekart.in");
    if (existingAdmin == null)
    {
        var adminPassword = builder.Configuration["AdminSeedPassword"] ?? "snekart2025";
        await authRepository.CreateCustomerAsync(new Customer
        {
            Name         = "Admin",
            Email        = "admin@snekart.in",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
            Level        = "admin",
            CreatedAt    = DateTime.UtcNow,
        });
    }
}


app.UseCors("ReactApp");
app.UseRateLimiter();
app.UseMiddleware<SessionMiddleware>();

// After a successful create/update/delete of a product, blog post, category, testimonial, tier or Home video slide, ask for a frontend
// rebuild so the pre-rendered pages and sitemap pick it up. Reviews (/api/products/{slug}/reviews)
// aren't part of the pre-rendered HTML, so they don't trigger one.
app.Use(async (context, next) =>
{
    await next();

    var request = context.Request;
    if (HttpMethods.IsGet(request.Method) || HttpMethods.IsHead(request.Method) || HttpMethods.IsOptions(request.Method)) return;
    if (context.Response.StatusCode is < 200 or >= 300) return;

    var path = request.Path;
    var isContent = path.StartsWithSegments("/api/products") || path.StartsWithSegments("/api/blogposts") ||
                    path.StartsWithSegments("/api/categories") || path.StartsWithSegments("/api/testimonials") ||
                    path.StartsWithSegments("/api/tiers") || path.StartsWithSegments("/api/homeslides");
    if (!isContent || path.Value!.Contains("/reviews", StringComparison.OrdinalIgnoreCase)) return;

    context.RequestServices.GetRequiredService<IDeployHookTrigger>().Request($"{request.Method} {path}");
});

// Lightweight keep-alive / uptime probe. Returns 200 with no DB or auth work,
// so UptimeRobot can ping it every 5 min cheaply to stop the host idling.
app.MapGet("/health", () => Results.Text("healthy"));

app.MapControllers();
app.Run();
