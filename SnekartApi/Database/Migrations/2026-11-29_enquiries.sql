-- One-off migration (2026-11-29): corporate / bulk enquiries from the /corporate page,
-- followed up in Admin → Enquiries.
-- Run once against the production database (Neon → SQL Editor → paste all → Run).
-- Safe to re-run. Fresh databases get the same result from Tables.sql + Procedures/.

CREATE TABLE IF NOT EXISTS enquiries (
    id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    company       VARCHAR(150)  NULL,                  -- optional: individuals ordering for a wedding have none
    phone         VARCHAR(20)   NOT NULL,
    email         VARCHAR(200)  NOT NULL,
    quantity      INT           NOT NULL,              -- number of hampers
    budget        VARCHAR(50)   NULL,                  -- per hamper, one of the ranges on the form, e.g. "₹1,000 – ₹2,000"
    occasion      VARCHAR(100)  NULL,                  -- e.g. "Diwali / festival", "Client gifting"
    deliverydate  DATE          NULL,
    message       TEXT          NULL,
    status        VARCHAR(20)   NOT NULL DEFAULT 'New', -- New, Contacted, Quote sent, Won, Lost
    notes         TEXT          NULL,                  -- admin-only follow-up notes
    createdat     TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_enquiries_createdat ON enquiries(createdat DESC);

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

CREATE OR REPLACE FUNCTION usp_enquiry_delete(p_id INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM enquiries WHERE id = p_id;
    RETURN FOUND;
END;
$$;

