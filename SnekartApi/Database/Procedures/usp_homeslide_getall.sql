-- The Home-page video slides (slots 1–6) that have a video, in slot order.
CREATE OR REPLACE FUNCTION usp_homeslide_getall()
RETURNS TABLE (
    slot INT, video VARCHAR(1000), poster VARCHAR(1000), caption VARCHAR(100),
    linkurl VARCHAR(300), linktext VARCHAR(40), updatedat TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT h.slot, h.video, h.poster, h.caption, h.linkurl, h.linktext, h.updatedat
    FROM homeslides h
    ORDER BY h.slot;
END;
$$;
