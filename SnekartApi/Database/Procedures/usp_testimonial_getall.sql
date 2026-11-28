-- All testimonials in display order. p_publishedonly = TRUE for the public site, FALSE for Admin.
CREATE OR REPLACE FUNCTION usp_testimonial_getall(p_publishedonly BOOLEAN)
RETURNS TABLE (
    id INT, customername VARCHAR(100), location VARCHAR(100), quote TEXT, image VARCHAR(1000),
    video VARCHAR(1000), ispublished BOOLEAN, sortorder INT, createdat TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT t.id, t.customername, t.location, t.quote, t.image, t.video, t.ispublished, t.sortorder, t.createdat
    FROM testimonials t
    WHERE NOT p_publishedonly OR t.ispublished
    ORDER BY t.sortorder, t.id;
END;
$$;
