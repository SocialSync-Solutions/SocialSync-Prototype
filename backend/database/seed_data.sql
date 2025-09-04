-- Seed data for test users
-- Run after the main schema is created

-- Insert test users
INSERT INTO "Users" (
    "First_Name", "Middle_Name", "Last_Name", 
    "Email_Address", "Password", 
    "Dob", "Sex", 
    "Country", "Street_Address", "City", "State", "Zip_Code"
) VALUES 
    -- Test Patient
    ('John', NULL, 'Doe', 
     'john.doe@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY.Ne.2AiJ2U/Be',  -- password: securepassword
     '1990-01-15', 'Male',
     'USA', '123 Patient St', 'Test City', 'CA', '12345'),
    
    -- Test Practitioner  
    ('Jane', 'A', 'Smith',
     'jane.smith@example.com', '$2b$12$7C.Q6R8zBUh4FJYVLc9X6OLHMPHzVHZ4Y9FhHNMmyGtRKJjBQJN8O',  -- password: securepassword123
     '1985-06-20', 'Female',
     'USA', '456 Doctor Ave', 'Medical City', 'NY', '54321')
ON CONFLICT ("Email_Address") DO NOTHING;

-- Get the user IDs for the test users
DO $$
DECLARE
    patient_user_id INTEGER;
    practitioner_user_id INTEGER;
BEGIN
    -- Get patient user ID
    SELECT "User_ID" INTO patient_user_id 
    FROM "Users" 
    WHERE "Email_Address" = 'john.doe@example.com';
    
    -- Get practitioner user ID
    SELECT "User_ID" INTO practitioner_user_id
    FROM "Users"
    WHERE "Email_Address" = 'jane.smith@example.com';
    
    -- Insert patient record if user exists
    IF patient_user_id IS NOT NULL THEN
        INSERT INTO "ASD_Patients" ("User_ID", "Enrollment_Date")
        VALUES (patient_user_id, '2024-01-01')
        ON CONFLICT DO NOTHING;
    END IF;
    
    -- Insert practitioner record if user exists
    IF practitioner_user_id IS NOT NULL THEN
        INSERT INTO "ASD_Practitioners" ("User_ID")
        VALUES (practitioner_user_id)
        ON CONFLICT DO NOTHING;
    END IF;
END$$;