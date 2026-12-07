-- =========================================================
-- Gym360 Database Schema for MySQL
-- Full-Stack Gym & Fitness Center Management System
-- =========================================================

CREATE DATABASE IF NOT EXISTS gym360_db;
USE gym360_db;

-- 1. Users / Admin Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Manager', 'Trainer', 'Receptionist') DEFAULT 'Admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Membership Packages Table
CREATE TABLE IF NOT EXISTS packages (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    duration INT NOT NULL COMMENT 'Duration in months',
    plan_type ENUM('Monthly', 'Quarterly', 'Half-Yearly', 'Yearly') DEFAULT 'Monthly',
    category ENUM('Cardio', 'Weight Training', 'Yoga', 'Zumba', 'General') DEFAULT 'General',
    features JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Staff / Trainers Table
CREATE TABLE IF NOT EXISTS trainers (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role ENUM('Trainer', 'Manager', 'Receptionist') DEFAULT 'Trainer',
    specialization JSON,
    phone VARCHAR(20),
    email VARCHAR(150),
    salary DECIMAL(10, 2) DEFAULT 0.00,
    commission DECIMAL(5, 2) DEFAULT 0.00,
    rating DECIMAL(2, 1) DEFAULT 5.0,
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. Members Table
CREATE TABLE IF NOT EXISTS members (
    id VARCHAR(50) PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    dob DATE,
    age INT,
    gender ENUM('Male', 'Female', 'Non-Binary', 'Other') DEFAULT 'Male',
    phone VARCHAR(20),
    email VARCHAR(150),
    address TEXT,
    emergency_contact VARCHAR(50),
    health_conditions JSON,
    membership_type VARCHAR(100) DEFAULT 'Monthly',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    trainer_id VARCHAR(50),
    package_id VARCHAR(50),
    joining_fee DECIMAL(10, 2) DEFAULT 0.00,
    payment_status ENUM('Paid', 'Pending', 'Overdue') DEFAULT 'Paid',
    bmi DECIMAL(4, 1) DEFAULT 0.0,
    weight DECIMAL(5, 2) DEFAULT 70.0,
    height DECIMAL(5, 2) DEFAULT 170.0,
    photo_url VARCHAR(255),
    goal ENUM('Weight Loss', 'Weight Gain', 'Muscle Gain', 'Endurance', 'General Fitness', 'Powerlifting') DEFAULT 'General Fitness',
    workout_plan JSON,
    nutrition_plan TEXT,
    daily_calories INT DEFAULT 2000,
    protein INT DEFAULT 150,
    carbs INT DEFAULT 200,
    fat INT DEFAULT 70,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (trainer_id) REFERENCES trainers(id) ON DELETE SET NULL,
    FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL
);

-- 5. Invoices / Billing Table
CREATE TABLE IF NOT EXISTS invoices (
    id VARCHAR(50) PRIMARY KEY,
    member_id VARCHAR(50) NOT NULL,
    member_name VARCHAR(150) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    status ENUM('Paid', 'Pending', 'Overdue') DEFAULT 'Paid',
    items JSON,
    payment_mode ENUM('Cash', 'Bank', 'Online', 'Cheque') DEFAULT 'Cash',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE
);

-- 6. Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    id VARCHAR(50) PRIMARY KEY,
    member_id VARCHAR(50) NOT NULL,
    member_name VARCHAR(150) NOT NULL,
    date DATE NOT NULL,
    check_in TIME NOT NULL,
    check_out TIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE
);

-- 7. Suppliers Table
CREATE TABLE IF NOT EXISTS suppliers (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    contact_person VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(150),
    address TEXT,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    expiry_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 9. Purchase Orders Table
CREATE TABLE IF NOT EXISTS purchases (
    id VARCHAR(50) PRIMARY KEY,
    supplier_id VARCHAR(50) NOT NULL,
    supplier_name VARCHAR(150) NOT NULL,
    item_name VARCHAR(150) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    status ENUM('Pending', 'Received', 'Cancelled') DEFAULT 'Received',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
);

-- 10. Product Sales Table
CREATE TABLE IF NOT EXISTS product_sales (
    id VARCHAR(50) PRIMARY KEY,
    member_id VARCHAR(50),
    member_name VARCHAR(150) NOT NULL,
    product_id VARCHAR(50) NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. Vouchers / Accounting Entries
CREATE TABLE IF NOT EXISTS vouchers (
    id VARCHAR(50) PRIMARY KEY,
    date DATE NOT NULL,
    type ENUM('Income', 'Expense') NOT NULL,
    category VARCHAR(100) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    description TEXT,
    reference_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for optimal lookup
CREATE INDEX idx_members_phone ON members(phone);
CREATE INDEX idx_invoices_date ON invoices(date);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_vouchers_date ON vouchers(date);
