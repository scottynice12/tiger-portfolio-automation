/******************************************************************************
You are managing the database for a major advocacy cause. Your marketing team launches continuous campaigns to acquire new donors. They want to understand the distribution of donor acquisition speed and how loyal these donors are over time.
You have two tables: donors and donations.
*******************************************************************************/
-- Table 1: donors
CREATE TABLE donors (
    donor_id INT PRIMARY KEY,
    donor_name VARCHAR(100),
    signup_date DATE,
    acquisition_channel VARCHAR(50) -- e.g., 'Social Media', 'Email', 'Event'
);

-- Table 2: donations
CREATE TABLE donations (
    donation_id INT PRIMARY KEY,
    donor_id INT,
    donation_date DATE,
    amount DECIMAL(10, 2),
    FOREIGN KEY (donor_id) REFERENCES donors(donor_id)
);

-- Sample Data
INSERT INTO donors (donor_id, donor_name, signup_date, acquisition_channel) VALUES
(1, 'Alice Smith', '2025-01-10', 'Social Media'),
(2, 'Bob Jones', '2025-01-15', 'Email'),
(3, 'Charlie Brown', '2025-02-01', 'Social Media'),
(4, 'Diana Prince', '2025-02-10', 'Event'),
(5, 'Evan Wright', '2025-03-05', 'Email'),
(6, 'Fiona Gallagher', '2025-03-12', 'Social Media');

INSERT INTO donations (donation_id, donor_id, donation_date, amount) VALUES
(101, 1', '2025-01-10', 50.00),
(102, 1, '2025-02-10', 50.00), -- Alice's 2nd donation (30 days later)
(103, 2, '2025-01-15', 100.00),
(104, 3, '2025-02-01', 25.00),
(105, 3, '2025-02-05', 25.00), -- Charlie's 2nd donation (4 days later)
(106, 3, '2025-03-01', 25.00), -- Charlie's 3rd donation (28 days later)
(107, 4, '2025-02-10', 200.00),
(108, 5, '2025-03-05', 75.00),
(109, 6, '2025-03-12', 150.00);