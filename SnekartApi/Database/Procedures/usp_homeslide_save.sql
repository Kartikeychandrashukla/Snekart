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
