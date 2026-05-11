
const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hrms_db',
  port: process.env.DB_PORT || 3306,
};

let db;

async function createTables() {
  const tables = [
    `CREATE TABLE IF NOT EXISTS departments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      head_of_department VARCHAR(100),
      employee_count INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      employee_id VARCHAR(20) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      role ENUM('admin','employee','manager','intern') DEFAULT 'employee',
      department_id INT,
      position VARCHAR(100),
      reporting_manager_id INT,
      join_date DATE,
      salary DECIMAL(10,2),
      status VARCHAR(20) DEFAULT 'active',
      profile_image VARCHAR(255),
      basic_salary DECIMAL(10,2) DEFAULT 0,
      hra DECIMAL(10,2) DEFAULT 0,
      transport_allowance DECIMAL(10,2) DEFAULT 0,
      medical_allowance DECIMAL(10,2) DEFAULT 0,
      special_allowance DECIMAL(10,2) DEFAULT 0,
      pf_deduction DECIMAL(10,2) DEFAULT 0,
      tax_deduction DECIMAL(10,2) DEFAULT 0,
      other_deductions DECIMAL(10,2) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
      FOREIGN KEY (reporting_manager_id) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS leave_types (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(50) NOT NULL,
      days_allowed INT NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS leave_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      leave_type_id INT NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      days_requested INT NOT NULL,
      reason TEXT,
      status VARCHAR(20) DEFAULT 'pending',
      approved_by INT,
      approved_at TIMESTAMP NULL,
      comments TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE CASCADE,
      FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS holidays (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      date DATE NOT NULL,
      type VARCHAR(20) DEFAULT 'public',
      year INT NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS attendance_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      date DATE NOT NULL,
      check_in TIME,
      check_out TIME,
      reason TEXT,
      status VARCHAR(20) DEFAULT 'pending',
      approved_by INT,
      approved_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    // employee_onboarding — matches your real hrms_db table exactly
    `CREATE TABLE IF NOT EXISTS employee_onboarding (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL DEFAULT 1,
      employee_id VARCHAR(20) UNIQUE NOT NULL,
      category ENUM('intern','employee','trainee') DEFAULT 'employee',
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(100) NOT NULL,
      gender VARCHAR(20) DEFAULT NULL,
      mobile_number VARCHAR(15) DEFAULT NULL,
      country VARCHAR(100) DEFAULT NULL,
      emergency_contact VARCHAR(100) DEFAULT NULL,
      profile_image VARCHAR(255) DEFAULT NULL,
      parent_name VARCHAR(100) DEFAULT NULL,
      parent_phone VARCHAR(15) DEFAULT NULL,
      parent_occupation VARCHAR(100) DEFAULT NULL,
      tenth_percentage DECIMAL(5,2) DEFAULT NULL,
      tenth_board VARCHAR(100) DEFAULT NULL,
      tenth_year YEAR DEFAULT NULL,
      twelfth_percentage DECIMAL(5,2) DEFAULT NULL,
      twelfth_board VARCHAR(100) DEFAULT NULL,
      twelfth_year YEAR DEFAULT NULL,
      ug_degree VARCHAR(100) DEFAULT NULL,
      ug_college VARCHAR(100) DEFAULT NULL,
      ug_specialization VARCHAR(100) DEFAULT NULL,
      ug_year YEAR DEFAULT NULL,
      ug_percentage DECIMAL(5,2) DEFAULT NULL,
      pg_degree VARCHAR(100) DEFAULT NULL,
      pg_college VARCHAR(100) DEFAULT NULL,
      pg_specialization VARCHAR(100) DEFAULT NULL,
      pg_year YEAR DEFAULT NULL,
      pg_percentage DECIMAL(5,2) DEFAULT NULL,
      department_id INT DEFAULT NULL,
      position VARCHAR(100) DEFAULT NULL,
      reporting_manager_id INT DEFAULT NULL,
      join_date DATE DEFAULT NULL,
      work_start_date DATE DEFAULT NULL,
      work_end_date DATE DEFAULT NULL,
      salary DECIMAL(10,2) DEFAULT NULL,
      basic_salary DECIMAL(10,2) DEFAULT '0.00',
      hra DECIMAL(10,2) DEFAULT '0.00',
      transport_allowance DECIMAL(10,2) DEFAULT '0.00',
      medical_allowance DECIMAL(10,2) DEFAULT '0.00',
      special_allowance DECIMAL(10,2) DEFAULT '0.00',
      pf_deduction DECIMAL(10,2) DEFAULT '0.00',
      tax_deduction DECIMAL(10,2) DEFAULT '0.00',
      other_deductions DECIMAL(10,2) DEFAULT '0.00',
      stipend_status ENUM('stipend','non-stipend') DEFAULT 'non-stipend',
      stipend_amount DECIMAL(10,2) DEFAULT NULL,
      registration_fee DECIMAL(10,2) DEFAULT NULL,
      bank_name VARCHAR(100) DEFAULT NULL,
      bank_branch VARCHAR(100) DEFAULT NULL,
      bank_ifsc VARCHAR(20) DEFAULT NULL,
      bank_account_number VARCHAR(20) DEFAULT NULL,
      hod_name VARCHAR(100) DEFAULT NULL,
      hod_mobile VARCHAR(15) DEFAULT NULL,
      reference_name VARCHAR(100) DEFAULT NULL,
      reference_mobile VARCHAR(15) DEFAULT NULL,
      certificate_provided ENUM('yes','no') DEFAULT 'no',
      client_component ENUM('yes','no') DEFAULT 'no',
      client_location VARCHAR(255) DEFAULT NULL,
      linkedin_url VARCHAR(255) DEFAULT NULL,
      google_location VARCHAR(255) DEFAULT NULL,
      onboarding_status ENUM('pending','in_progress','completed','on_hold') DEFAULT 'pending',
      completion_percentage INT DEFAULT '0',
      documents_uploaded INT DEFAULT '0',
      certifications_count INT DEFAULT '0',
      created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      completed_at TIMESTAMP NULL DEFAULT NULL,
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
    )`
  ];
  try {
    for (const table of tables) await db.execute(table);
    console.log('✅ Tables ready');
  } catch (error) {
    console.error('Error creating tables:', error);
  }
}

async function testTableCreation() {
  try {
    db = mysql.createPool(dbConfig);
    await createTables();
    const [rows] = await db.execute('SHOW TABLES');
    console.log('Tables in database:', rows.map(r => Object.values(r)[0]));
    await db.end();
  } catch (error) {
    console.error('❌ Table creation test failed:', error);
  }
}

testTableCreation();
