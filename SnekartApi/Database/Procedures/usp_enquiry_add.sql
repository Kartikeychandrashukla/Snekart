-- Saves a corporate / bulk enquiry from the /corporate page. Status starts as 'New'.
CREATE OR REPLACE FUNCTION usp_enquiry_add(
    p_name VARCHAR(100), p_company VARCHAR(150), p_phone VARCHAR(20), p_email VARCHAR(200),
    p_quantity INT, p_budget VARCHAR(50), p_occasion VARCHAR(100), p_deliverydate DATE, p_message TEXT
) RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
    new_id INT;
BEGIN
    INSERT INTO enquiries (name, company, phone, email, quantity, budget, occasion, deliverydate, message)
    VALUES (p_name, p_company, p_phone, p_email, p_quantity, p_budget, p_occasion, p_deliverydate, p_message)
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$$;
