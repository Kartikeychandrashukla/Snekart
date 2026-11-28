CREATE OR REPLACE FUNCTION usp_testimonial_update(
    p_id INT, p_customername VARCHAR(100), p_location VARCHAR(100), p_quote TEXT, p_image VARCHAR(1000),
    p_video VARCHAR(1000), p_ispublished BOOLEAN, p_sortorder INT
) RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE testimonials
    SET customername = p_customername, location = p_location, quote = p_quote, image = p_image,
        video = p_video, ispublished = p_ispublished, sortorder = p_sortorder
    WHERE id = p_id;
    RETURN FOUND;
END;
$$;
