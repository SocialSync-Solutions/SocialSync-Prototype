-- PostgreSQL Schema for SocialSync Database
-- Create database (run as superuser if needed)
-- CREATE DATABASE socialsyncdb;

-- Connect to the database
-- \c socialsyncdb;

-- Create custom ENUM type for Sex
CREATE TYPE sex_enum AS ENUM ('Male', 'Female', 'Other');

-- Drop tables in a specific order to respect foreign key relationships
DROP TABLE IF EXISTS patient_practitioner CASCADE;
DROP TABLE IF EXISTS Sessions CASCADE;
DROP TABLE IF EXISTS ASD_Practitioners CASCADE;
DROP TABLE IF EXISTS ASD_Patients CASCADE;
DROP TABLE IF EXISTS Users CASCADE;

-- Drop the enum type if it exists
DROP TYPE IF EXISTS sex_enum CASCADE;
CREATE TYPE sex_enum AS ENUM ('Male', 'Female', 'Other');

-- Create the Users table
CREATE TABLE Users (
    User_ID SERIAL PRIMARY KEY,
    First_Name VARCHAR(255) NOT NULL,
    Middle_Name VARCHAR(255),
    Last_Name VARCHAR(255) NOT NULL,
    Email_Address VARCHAR(255) NOT NULL UNIQUE,
    Dob DATE NOT NULL,
    Sex sex_enum NOT NULL,
    Country VARCHAR(255) NOT NULL,
    Street_Address VARCHAR(255) NOT NULL,
    City VARCHAR(255) NOT NULL,
    State VARCHAR(255) NOT NULL,
    Zip_Code VARCHAR(10) NOT NULL,
    Password VARCHAR(255) NOT NULL
);

-- Create the ASD_Patients table
CREATE TABLE ASD_Patients (
    Patient_ID SERIAL PRIMARY KEY,
    User_ID INTEGER NOT NULL,
    Enrollment_Date DATE NOT NULL,
    FOREIGN KEY (User_ID) REFERENCES Users(User_ID) ON DELETE CASCADE
);

-- Create the ASD_Practitioners table
CREATE TABLE ASD_Practitioners (
    Practitioner_ID SERIAL PRIMARY KEY,
    User_ID INTEGER NOT NULL,
    FOREIGN KEY (User_ID) REFERENCES Users(User_ID) ON DELETE CASCADE
);

-- Create the patient_practitioner table for many-to-many relationships
CREATE TABLE patient_practitioner (
    Patient_ID INTEGER NOT NULL,
    Practitioner_ID INTEGER NOT NULL,
    PRIMARY KEY (Patient_ID, Practitioner_ID),
    FOREIGN KEY (Patient_ID) REFERENCES ASD_Patients(Patient_ID) ON DELETE CASCADE,
    FOREIGN KEY (Practitioner_ID) REFERENCES ASD_Practitioners(Practitioner_ID) ON DELETE CASCADE
);

-- Create the Sessions table
CREATE TABLE Sessions (
    Session_ID SERIAL PRIMARY KEY,
    Patient_ID INTEGER NOT NULL,
    Practitioner_ID INTEGER NOT NULL,
    Session_Date DATE NOT NULL,
    Session_Start_Time TIME NOT NULL,
    Session_End_Time TIME NOT NULL,
    FOREIGN KEY (Patient_ID) REFERENCES ASD_Patients(Patient_ID) ON DELETE CASCADE,
    FOREIGN KEY (Practitioner_ID) REFERENCES ASD_Practitioners(Practitioner_ID) ON DELETE CASCADE
);

-- Create indexes for optimized searching
CREATE INDEX idx_patient ON ASD_Patients(User_ID);
CREATE INDEX idx_practitioner ON ASD_Practitioners(User_ID);
CREATE INDEX idx_sessions ON Sessions(Session_Date, Patient_ID, Practitioner_ID);

-- Create additional indexes for foreign keys (PostgreSQL best practice)
CREATE INDEX idx_patient_practitioner_patient ON patient_practitioner(Patient_ID);
CREATE INDEX idx_patient_practitioner_practitioner ON patient_practitioner(Practitioner_ID);
CREATE INDEX idx_sessions_patient ON Sessions(Patient_ID);
CREATE INDEX idx_sessions_practitioner ON Sessions(Practitioner_ID);

-- Insert sample data into the database
INSERT INTO Users (First_Name, Middle_Name, Last_Name, Email_Address, Password, Dob, Sex, Country, Street_Address, City, State, Zip_Code)
VALUES ('John', 'Quincy', 'Doe', 'john.doe@example.com', 'securepassword', '1990-05-21', 'Male', 'USA', '123 Elm St', 'Anytown', 'CA', '90210');

INSERT INTO Users (First_Name, Middle_Name, Last_Name, Email_Address, Password, Dob, Sex, Country, Street_Address, City, State, Zip_Code)
VALUES ('Jane', NULL, 'Smith', 'jane.smith@example.com', 'securepassword123', '1985-08-15', 'Female', 'USA', '456 Oak St', 'Othertown', 'NY', '10001');

-- Get the inserted user IDs (PostgreSQL specific)
DO $$
DECLARE
    john_id INTEGER;
    jane_id INTEGER;
BEGIN
    SELECT User_ID INTO john_id FROM Users WHERE Email_Address = 'john.doe@example.com';
    SELECT User_ID INTO jane_id FROM Users WHERE Email_Address = 'jane.smith@example.com';
    
    -- Insert patient and practitioner records
    INSERT INTO ASD_Patients (User_ID, Enrollment_Date) VALUES (john_id, '2023-01-01');
    INSERT INTO ASD_Practitioners (User_ID) VALUES (jane_id);
    
    -- Get the patient and practitioner IDs
    INSERT INTO patient_practitioner (Patient_ID, Practitioner_ID) 
    SELECT p.Patient_ID, pr.Practitioner_ID 
    FROM ASD_Patients p, ASD_Practitioners pr 
    WHERE p.User_ID = john_id AND pr.User_ID = jane_id;
    
    -- Insert session
    INSERT INTO Sessions (Patient_ID, Practitioner_ID, Session_Date, Session_Start_Time, Session_End_Time)
    SELECT p.Patient_ID, pr.Practitioner_ID, '2023-01-02', '09:00:00', '10:00:00'
    FROM ASD_Patients p, ASD_Practitioners pr
    WHERE p.User_ID = john_id AND pr.User_ID = jane_id;
END $$;

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO socialsync;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO socialsync;

-- Verify the data
SELECT 'Users table count:' as info, COUNT(*) as count FROM Users
UNION ALL
SELECT 'Patients count:', COUNT(*) FROM ASD_Patients
UNION ALL
SELECT 'Practitioners count:', COUNT(*) FROM ASD_Practitioners
UNION ALL
SELECT 'Sessions count:', COUNT(*) FROM Sessions;