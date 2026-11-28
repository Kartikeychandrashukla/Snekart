CREATE OR REPLACE FUNCTION usp_testimonial_add(
    p_customername VARCHAR(100), p_location VARCHAR(100), p_quote TEXT, p_image VARCHAR(1000),
    p_video VARCHAR(1000), p_ispublished BOOLEAN, p_sortorder INT, p_createdat TIMESTAMPTZ
) RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
    new_id INT;
BEGIN
    INSERT INTO testimonials (customername, location, quote, image, video, ispublished, sortorder, createdat)
    VALUES (p_customername, p_location, p_quote, p_image, p_video, p_ispublished, p_sortorder, p_createdat)
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$$;
