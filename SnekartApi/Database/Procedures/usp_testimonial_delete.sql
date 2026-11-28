CREATE OR REPLACE FUNCTION usp_testimonial_delete(p_id INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM testimonials WHERE id = p_id;
    RETURN FOUND;
END;
$$;
