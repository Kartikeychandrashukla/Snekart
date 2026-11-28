-- Renaming a tier also renames it on every product that uses it (products keep a copy of the
-- name in tierlabel). Past orders keep the name they were placed with.
CREATE OR REPLACE FUNCTION usp_tier_update(
    p_id INT, p_name VARCHAR(100), p_pricemin NUMERIC(18,2), p_pricemax NUMERIC(18,2),
    p_color VARCHAR(20), p_sortorder INT
) RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE tiers
    SET name = p_name, pricemin = p_pricemin, pricemax = p_pricemax, color = p_color, sortorder = p_sortorder
    WHERE id = p_id;

    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    UPDATE products SET tierlabel = p_name WHERE tier = p_id;
    RETURN TRUE;
END;
$$;
