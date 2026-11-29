-- Every enquiry for Admin → Enquiries, newest first.
CREATE OR REPLACE FUNCTION usp_enquiry_getall()
RETURNS TABLE (
    id INT, name VARCHAR(100), company VARCHAR(150), phone VARCHAR(20), email VARCHAR(200),
    quantity INT, budget VARCHAR(50), occasion VARCHAR(100), deliverydate DATE, message TEXT,
    status VARCHAR(20), notes TEXT, createdat TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT e.id, e.name, e.company, e.phone, e.email, e.quantity, e.budget, e.occasion,
           e.deliverydate, e.message, e.status, e.notes, e.createdat
    FROM enquiries e
    ORDER BY e.createdat DESC, e.id DESC;
END;
$$;
