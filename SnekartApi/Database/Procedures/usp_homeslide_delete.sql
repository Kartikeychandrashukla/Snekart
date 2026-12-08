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
