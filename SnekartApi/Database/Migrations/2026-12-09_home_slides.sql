-- One-off migration (2026-12-09): the 6 video slides on the Home page, managed in
-- Admin → Home Videos.
-- Run once against the production database (Neon → SQL Editor → paste all → Run).
-- Safe to re-run. Fresh databases get the same result from Tables.sql + Procedures/.

CREATE TABLE IF NOT EXISTS homeslides (
    slot       INT            PRIMARY KEY CHECK (slot BETWEEN 1 AND 6), -- position in the carousel
    video      VARCHAR(1000)  NOT NULL,              -- usually /api/uploads/video/…
    poster     VARCHAR(1000)  NULL,                  -- optional cover image shown before it plays
    caption    VARCHAR(100)   NULL,                  -- e.g. "Unboxing our Diwali hamper"
    linkurl    VARCHAR(300)   NULL,                  -- optional, e.g. /shop/… or /festivals/diwali
    linktext   VARCHAR(40)    NULL,                  -- button text; "Shop this" when empty
    updatedat  TIMESTAMPTZ    NOT NULL DEFAULT now()
);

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

-- Sets slide p_slot (1–6): creates it, or replaces what was there.
CREATE OR REPLACE FUNCTION usp_homeslide_save(
    p_slot INT, p_video VARCHAR(1000), p_poster VARCHAR(1000), p_caption VARCHAR(100),
    p_linkurl VARCHAR(300), p_linktext VARCHAR(40)
) RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO homeslides (slot, video, poster, caption, linkurl, linktext, updatedat)
    VALUES (p_slot, p_video, p_poster, p_caption, p_linkurl, p_linktext, now())
    ON CONFLICT (slot) DO UPDATE
    SET video = EXCLUDED.video, poster = EXCLUDED.poster, caption = EXCLUDED.caption,
        linkurl = EXCLUDED.linkurl, linktext = EXCLUDED.linktext, updatedat = now();
END;
$$;

-- Empties slide p_slot. TRUE if it had something in it.
CREATE OR REPLACE FUNCTION usp_homeslide_delete(p_slot INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM homeslides WHERE slot = p_slot;
    RETURN FOUND;
END;
$$;

