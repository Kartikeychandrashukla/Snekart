-- One-off migration (2026-11-29): testimonials shown on the Home page, managed in Admin.
-- Run once against the production database (Neon → SQL Editor → paste all → Run).
-- Safe to re-run. Fresh databases get the same result from Tables.sql + Procedures/.

CREATE TABLE IF NOT EXISTS testimonials (
    id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customername  VARCHAR(100)   NOT NULL,
    location      VARCHAR(100)   NULL,
    quote         TEXT           NOT NULL,
    image         VARCHAR(1000)  NULL,
    video         VARCHAR(1000)  NULL,
    ispublished   BOOLEAN        NOT NULL DEFAULT TRUE,
    sortorder     INT            NOT NULL DEFAULT 0,
    createdat     TIMESTAMPTZ    NOT NULL DEFAULT now()
);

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

CREATE OR REPLACE FUNCTION usp_testimonial_delete(p_id INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM testimonials WHERE id = p_id;
    RETURN FOUND;
END;
$$;

