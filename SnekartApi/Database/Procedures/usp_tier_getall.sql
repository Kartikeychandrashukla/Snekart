-- All tiers in display order.
CREATE OR REPLACE FUNCTION usp_tier_getall()
RETURNS TABLE (
    id INT, name VARCHAR(100), pricemin NUMERIC(18,2), pricemax NUMERIC(18,2),
    color VARCHAR(20), sortorder INT, createdat TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT t.id, t.name, t.pricemin, t.pricemax, t.color, t.sortorder, t.createdat
    FROM tiers t
    ORDER BY t.sortorder, t.id;
END;
$$;
