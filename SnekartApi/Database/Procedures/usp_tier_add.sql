CREATE OR REPLACE FUNCTION usp_tier_add(
    p_name VARCHAR(100), p_pricemin NUMERIC(18,2), p_pricemax NUMERIC(18,2), p_color VARCHAR(20),
    p_sortorder INT, p_createdat TIMESTAMPTZ
) RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
    new_id INT;
BEGIN
    INSERT INTO tiers (name, pricemin, pricemax, color, sortorder, createdat)
    VALUES (p_name, p_pricemin, p_pricemax, p_color, p_sortorder, p_createdat)
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$$;
