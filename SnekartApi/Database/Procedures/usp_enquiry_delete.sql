CREATE OR REPLACE FUNCTION usp_enquiry_delete(p_id INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM enquiries WHERE id = p_id;
    RETURN FOUND;
END;
$$;
