-- Admin follow-up: change an enquiry's status (New → Contacted → Quote sent → Won / Lost) and notes.
CREATE OR REPLACE FUNCTION usp_enquiry_update(p_id INT, p_status VARCHAR(20), p_notes TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE enquiries SET status = p_status, notes = p_notes WHERE id = p_id;
    RETURN FOUND;
END;
$$;
