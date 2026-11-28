-- Returns 0 = not found, 1 = deleted, 2 = blocked (still used by a product).
CREATE OR REPLACE FUNCTION usp_tier_delete(p_id INT)
RETURNS INT
LANGUAGE plpgsql
AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM tiers WHERE id = p_id) THEN
        RETURN 0;
    END IF;

    IF EXISTS (SELECT 1 FROM products WHERE tier = p_id) THEN
        RETURN 2;
    END IF;

    DELETE FROM tiers WHERE id = p_id;
    RETURN 1;
END;
$$;
