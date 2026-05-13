const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
require('dotenv').config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: "https://projectpp-22qg.onrender.com",
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// ── Nodemailer transporter ─────────────────────────────────────────────────────
// Add these to your .env file:
//   EMAIL_HOST=smtp.gmail.com
//   EMAIL_PORT=587
//   EMAIL_USER=yourhrms@gmail.com
//   EMAIL_PASS=xxxx xxxx xxxx xxxx   (Gmail App Password)
//   EMAIL_FROM=HRMS System <yourhrms@gmail.com>
const emailTransporter = nodemailer.createTransport({
  host:   process.env.EMAIL_HOST || 'smtp.gmail.com',
  port:   Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hrms_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let db;

async function initDatabase() {
  try {
    console.log('Attempting to create database pool...');
    db = mysql.createPool(dbConfig);
    console.log('Database pool created. Getting connection...');
    const connection = await db.getConnection();
    console.log('✅ Connected to MySQL database');
    connection.release();
    console.log('Attempting to create tables...');
    await createTables();
    console.log('Tables created (or already exist). Attempting to seed data...');
    await seedData();
    console.log('Data seeded (or already exists).');
    await syncPasswords();
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  }
}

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
    `CREATE TABLE IF NOT EXISTS travel_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      purpose VARCHAR(255) NOT NULL,
      destination VARCHAR(255) NOT NULL,
      travel_date DATE NOT NULL,
      return_date DATE NOT NULL,
      mode VARCHAR(50) DEFAULT 'Flight',
      estimated_cost DECIMAL(10,2) DEFAULT 0,
      advance_needed DECIMAL(10,2) DEFAULT 0,
      status ENUM('pending','approved','rejected') DEFAULT 'pending',
      reviewed_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS loan_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      loan_type VARCHAR(100) NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      tenure_months INT DEFAULT 12,
      purpose TEXT,
      status ENUM('pending','approved','rejected') DEFAULT 'pending',
      emi_amount DECIMAL(10,2) DEFAULT NULL,
      disbursed_date DATE DEFAULT NULL,
      reviewed_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS feedback_questions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      question TEXT NOT NULL,
      type ENUM('rating','text','choice') DEFAULT 'text',
      choices JSON DEFAULT NULL,
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS feedback_responses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      question_id INT NOT NULL,
      answer TEXT,
      experience_rating INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS notices (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      is_urgent TINYINT(1) DEFAULT 0,
      posted_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS policy_documents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) DEFAULT 'Policy',
      file_url VARCHAR(500) DEFAULT NULL,
      file_size VARCHAR(50) DEFAULT NULL,
      updated_on DATE DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS travel_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      purpose VARCHAR(255) NOT NULL,
      destination VARCHAR(255) NOT NULL,
      travel_date DATE NOT NULL,
      return_date DATE NOT NULL,
      mode VARCHAR(50) DEFAULT 'Flight',
      estimated_cost DECIMAL(10,2) DEFAULT 0,
      advance_needed DECIMAL(10,2) DEFAULT 0,
      status ENUM('pending','approved','rejected') DEFAULT 'pending',
      reviewed_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS loan_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      loan_type VARCHAR(100) NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      tenure_months INT DEFAULT 12,
      purpose TEXT,
      status ENUM('pending','approved','rejected') DEFAULT 'pending',
      emi_amount DECIMAL(10,2) DEFAULT NULL,
      disbursed_date DATE DEFAULT NULL,
      reviewed_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS feedback_questions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      question TEXT NOT NULL,
      type ENUM('rating','text','choice') DEFAULT 'text',
      choices JSON DEFAULT NULL,
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS feedback_responses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      question_id INT NOT NULL,
      answer TEXT,
      experience_rating INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_user_question (user_id, question_id)
    )`,
    `CREATE TABLE IF NOT EXISTS notices (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      is_urgent TINYINT(1) DEFAULT 0,
      posted_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS policy_documents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) DEFAULT 'Policy',
      file_url VARCHAR(500) DEFAULT NULL,
      file_size VARCHAR(50) DEFAULT NULL,
      updated_on DATE DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    // employee_onboarding — exact 22 columns from real hrms_db SQL dump
    `CREATE TABLE IF NOT EXISTS employee_onboarding (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      employee_id VARCHAR(20) UNIQUE NOT NULL,
      category ENUM('intern','employee','trainee') DEFAULT 'employee',
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      gender VARCHAR(20) DEFAULT NULL,
      mobile_number VARCHAR(15) DEFAULT NULL,
      country VARCHAR(100) DEFAULT NULL,
      department_id INT DEFAULT NULL,
      position VARCHAR(100) DEFAULT NULL,
      reporting_manager_id INT DEFAULT NULL,
      join_date DATE DEFAULT NULL,
      onboarding_status ENUM('pending','in_progress','completed','on_hold') DEFAULT 'pending',
      completion_percentage INT DEFAULT 0,
      documents_uploaded INT DEFAULT 0,
      certifications_count INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      completed_at TIMESTAMP NULL DEFAULT NULL,
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS salary_master (
      id INT AUTO_INCREMENT PRIMARY KEY,
      employee_id VARCHAR(20) NOT NULL,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      department_name VARCHAR(100) DEFAULT NULL,
      position VARCHAR(100) DEFAULT NULL,
      status VARCHAR(20) DEFAULT 'active',
      basic_salary DECIMAL(10,2) DEFAULT 0,
      hra DECIMAL(10,2) DEFAULT 0,
      transport_allowance DECIMAL(10,2) DEFAULT 0,
      medical_allowance DECIMAL(10,2) DEFAULT 0,
      special_allowance DECIMAL(10,2) DEFAULT 0,
      pf_deduction DECIMAL(10,2) DEFAULT 0,
      tax_deduction DECIMAL(10,2) DEFAULT 0,
      other_deductions DECIMAL(10,2) DEFAULT 0,
      salary DECIMAL(10,2) GENERATED ALWAYS AS (
        basic_salary + hra + transport_allowance + medical_allowance + special_allowance
        - pf_deduction - tax_deduction - other_deductions
      ) STORED,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  ];

  // Extra ALTER TABLE statements run separately (not in template literal array)
  const alterStatements = [
    // Drop UNIQUE constraint on daily_attendance so multiple sessions per day are stored
    `ALTER TABLE daily_attendance DROP INDEX unique_user_date`,
    "ALTER TABLE leave_requests ADD COLUMN IF NOT EXISTS session_type VARCHAR(20) DEFAULT 'full_day'",
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20) DEFAULT NULL',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS address VARCHAR(255) DEFAULT NULL',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS linkedin VARCHAR(255) DEFAULT NULL',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS github VARCHAR(255) DEFAULT NULL',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS skills TEXT DEFAULT NULL',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS about_me TEXT DEFAULT NULL',
    'ALTER TABLE users ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(255) DEFAULT NULL',
    'ALTER TABLE benefit_requests ADD COLUMN IF NOT EXISTS reviewed_by INT DEFAULT NULL',
    'ALTER TABLE benefit_requests ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP NULL DEFAULT NULL',
    'ALTER TABLE benefit_requests ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    'ALTER TABLE daily_attendance ADD COLUMN IF NOT EXISTS check_in_lat      DECIMAL(10,7) DEFAULT NULL',
    'ALTER TABLE daily_attendance ADD COLUMN IF NOT EXISTS check_in_lng      DECIMAL(10,7) DEFAULT NULL',
    'ALTER TABLE daily_attendance ADD COLUMN IF NOT EXISTS check_in_address  VARCHAR(255)  DEFAULT NULL',
    'ALTER TABLE daily_attendance ADD COLUMN IF NOT EXISTS check_in_accuracy INT           DEFAULT NULL',
    'ALTER TABLE daily_attendance ADD COLUMN IF NOT EXISTS check_out_lat     DECIMAL(10,7) DEFAULT NULL',
    'ALTER TABLE daily_attendance ADD COLUMN IF NOT EXISTS check_out_lng     DECIMAL(10,7) DEFAULT NULL',
    'ALTER TABLE daily_attendance ADD COLUMN IF NOT EXISTS check_out_address VARCHAR(255)  DEFAULT NULL',
    'ALTER TABLE daily_attendance ADD COLUMN IF NOT EXISTS check_out_accuracy INT          DEFAULT NULL',
    // Intern / Trainee extra columns on employee_onboarding
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS end_date DATE DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS college_name VARCHAR(150) DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS college_code VARCHAR(50) DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS internship_mode VARCHAR(30) DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS stipend TINYINT(1) DEFAULT 0",
    // Extra employee columns on employee_onboarding
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS skills TEXT DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS languages VARCHAR(255) DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS prev_company VARCHAR(150) DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS exp_years DECIMAL(4,1) DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS exp_role VARCHAR(100) DEFAULT NULL",
    "ALTER TABLE employee_onboarding ADD COLUMN IF NOT EXISTS reporting_role VARCHAR(50) DEFAULT NULL",
  ];

  const newTables = [
    `CREATE TABLE IF NOT EXISTS daily_attendance (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      date DATE NOT NULL,
      check_in TIME DEFAULT NULL,
      check_out TIME DEFAULT NULL,
      check_in_lat DECIMAL(10,7) DEFAULT NULL,
      check_in_lng DECIMAL(10,7) DEFAULT NULL,
      check_in_address VARCHAR(255) DEFAULT NULL,
      check_in_accuracy INT DEFAULT NULL,
      check_out_lat DECIMAL(10,7) DEFAULT NULL,
      check_out_lng DECIMAL(10,7) DEFAULT NULL,
      check_out_address VARCHAR(255) DEFAULT NULL,
      check_out_accuracy INT DEFAULT NULL,
      status ENUM('present','absent','leave','holiday','weekend') DEFAULT 'present',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS announcements (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      category ENUM('policy','event','alert','info') DEFAULT 'info',
      posted_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS employee_benefits (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      name VARCHAR(100) NOT NULL,
      type VARCHAR(50) NOT NULL,
      status ENUM('Active','Inactive','Pending','Available') DEFAULT 'Active',
      coverage VARCHAR(100) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS benefit_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      benefit_type VARCHAR(100) NOT NULL,
      reason TEXT NOT NULL,
      urgency ENUM('low','normal','high','urgent') DEFAULT 'normal',
      status ENUM('pending','approved','rejected') DEFAULT 'pending',
      reviewed_by INT DEFAULT NULL,
      reviewed_at TIMESTAMP NULL DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS payslip_history (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      month INT NOT NULL,
      year INT NOT NULL,
      gross_pay DECIMAL(10,2) DEFAULT 0,
      deductions DECIMAL(10,2) DEFAULT 0,
      net_pay DECIMAL(10,2) DEFAULT 0,
      credited_date DATE DEFAULT NULL,
      status ENUM('processed','pending') DEFAULT 'processed',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_user_month (user_id, month, year),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS leave_balance (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      leave_type_id INT NOT NULL,
      year INT NOT NULL,
      entitled_days INT NOT NULL DEFAULT 0,
      used_days DECIMAL(5,1) NOT NULL DEFAULT 0.0,
      pending_days DECIMAL(5,1) NOT NULL DEFAULT 0.0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_user_leave_year (user_id, leave_type_id, year),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS tasks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT DEFAULT NULL,
      due_date DATE NOT NULL,
      priority ENUM('low','medium','high') DEFAULT 'medium',
      status ENUM('open','ongoing','closed') DEFAULT 'open',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS intern_reimbursements (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      user_id       INT           NOT NULL,
      category      VARCHAR(50)   NOT NULL,
      amount        DECIMAL(10,2) NOT NULL,
      expense_date  DATE          NOT NULL,
      description   TEXT          DEFAULT NULL,
      receipt_name  VARCHAR(255)  DEFAULT NULL,
      receipt_path  VARCHAR(255)  DEFAULT NULL,
      status        ENUM('pending','approved','rejected') DEFAULT 'pending',
      reviewed_by   INT           DEFAULT NULL,
      reviewed_at   TIMESTAMP     NULL DEFAULT NULL,
      review_note   TEXT          DEFAULT NULL,
      created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
      updated_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
  ];
  // Run all CREATE TABLE statements
  for (const stmt of tables) {
    try {
      await db.execute(stmt);
    } catch (err) {
      console.error('Table create error:', err.message.slice(0, 120));
    }
  }

  // Run new tables
  for (const stmt of newTables) {
    try {
      await db.execute(stmt);
    } catch (err) {
      console.error('New table error:', err.message.slice(0, 120));
    }
  }

  // Run ALTER TABLE statements — ignore duplicate column errors
  for (const stmt of alterStatements) {
    try {
      await db.execute(stmt);
    } catch (err) {
      // Silently ignore: duplicate column, already exists, or key doesn't exist (DROP INDEX on missing key)
      const ignore = err.code === 'ER_DUP_FIELDNAME'
        || err.code === 'ER_CANT_DROP_FIELD_OR_KEY'
        || err.message.includes('Duplicate column')
        || err.message.includes('already exists')
        || err.message.includes("check that column/key exists");
      if (!ignore) console.error('ALTER TABLE error:', err.message.slice(0, 120));
    }
  }

  console.log('✅ Tables ready');
}

async function seedData() {
  try {
    const [users] = await db.execute('SELECT COUNT(*) as count FROM users');
    if (users[0].count > 0) { console.log('Sample data already exists'); return; }

    const departments = [
      ['Information Technology', 'Software development and IT infrastructure', 'John Smith'],
      ['Human Resources', 'Employee relations and organizational development', 'Sarah Johnson'],
      ['Finance', 'Financial planning and accounting', 'Michael Brown'],
      ['Marketing', 'Brand management and customer acquisition', 'Emily Davis']
    ];
    for (const dept of departments) {
      await db.execute('INSERT INTO departments (name, description, head_of_department) VALUES (?, ?, ?)', dept);
    }

    const hashedPassword = await bcrypt.hash('test123', 10);
    const userData = [
      ['EMP001', 'admin@itcs.com',    hashedPassword, 'Admin', 'User',    'admin',    2, 'HR Manager',                  null, '2023-01-01', 75000],
      ['EMP002', 'employee@itcs.com', hashedPassword, 'John',  'Doe',     'employee', 1, 'Software Engineer',           1,    '2023-02-15', 65000],
      ['EMP003', 'manager@itcs.com',  hashedPassword, 'Jane',  'Smith',   'manager',  1, 'IT Manager',                  1,    '2023-01-10', 85000],
      ['INT001', 'intern1@itcs.com',  hashedPassword, 'Sam',   'Wilson',  'intern',   1, 'Software Engineering Intern', 1,    '2024-01-15', 15000],
      ['INT002', 'intern2@itcs.com',  hashedPassword, 'Alex',  'Johnson', 'intern',   1, 'Marketing Intern',            2,    '2024-02-01', 12000]
    ];
    for (const user of userData) {
      await db.execute(
        'INSERT INTO users (employee_id,email,password,first_name,last_name,role,department_id,position,reporting_manager_id,join_date,salary) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
        user
      );
    }

    for (const lt of [['Annual Leave',21,'Yearly vacation'],['Sick Leave',10,'Medical'],['Personal Leave',5,'Personal time off'],['Maternity Leave',90,'Maternity']]) {
      await db.execute('INSERT INTO leave_types (name,days_allowed,description) VALUES (?,?,?)', lt);
    }
    for (const h of [['New Year Day','2024-01-01','public',2024],['Independence Day','2024-08-15','public',2024],['Gandhi Jayanti','2024-10-02','public',2024],['Christmas','2024-12-25','public',2024]]) {
      await db.execute('INSERT INTO holidays (name,date,type,year) VALUES (?,?,?,?)', h);
    }

    // Seed leave_balance for all users × all leave_types for current year
    const currentYear = new Date().getFullYear();
    const [allUsers] = await db.execute('SELECT id FROM users');
    const [allLeaveTypes] = await db.execute('SELECT id, days_allowed FROM leave_types');
    for (const u of allUsers) {
      for (const lt of allLeaveTypes) {
        await db.execute(
          `INSERT IGNORE INTO leave_balance (user_id, leave_type_id, year, entitled_days) VALUES (?, ?, ?, ?)`,
          [u.id, lt.id, currentYear, lt.days_allowed]
        );
      }
    }

    // Seed payslip_history for last 3 months for all users
    const [salaryUsers] = await db.execute('SELECT id, salary FROM users WHERE salary > 0');
    for (const u of salaryUsers) {
      const gross = parseFloat(u.salary) || 0;
      const basic = Math.round(gross * 0.40);
      const pf    = Math.round(basic * 0.12);
      const ded   = pf;
      const net   = gross - ded;
      for (let offset = 1; offset <= 3; offset++) {
        const d = new Date();
        d.setMonth(d.getMonth() - offset);
        const m = d.getMonth() + 1;
        const y = d.getFullYear();
        const creditedDate = `${y}-${String(m).padStart(2,'0')}-28`;
        await db.execute(
          `INSERT IGNORE INTO payslip_history (user_id, month, year, gross_pay, deductions, net_pay, credited_date, status) VALUES (?,?,?,?,?,?,?,'processed')`,
          [u.id, m, y, gross, ded, net, creditedDate]
        );
      }
    }

    // Seed feedback questions
    const feedbackQs = [
      ['How would you rate your overall internship experience so far?', 'rating',  null],
      ['How well has your mentor supported your learning?',              'rating',  null],
      ['What aspect of the internship do you find most valuable?',       'choice',  JSON.stringify(['Technical skills','Team collaboration','Industry exposure','Mentorship'])],
      ['Do you feel your work is meaningful and impactful?',             'choice',  JSON.stringify(['Strongly Agree','Agree','Neutral','Disagree'])],
      ['Any suggestions to improve the internship program?',             'text',    null],
    ];
    for (const q of feedbackQs) {
      await db.execute('INSERT IGNORE INTO feedback_questions (question, type, choices) VALUES (?, ?, ?)', q);
    }

    // Seed policy documents
    const policyDocs = [
      ['Internship Code of Conduct',          'Policy',     '248 KB', '2024-01-15'],
      ['Leave & Attendance Policy',            'HR',         '312 KB', '2024-02-01'],
      ['IT Security & Data Privacy Policy',    'IT',         '195 KB', '2024-01-20'],
      ['Grievance Redressal Procedure',        'Policy',     '178 KB', '2023-12-10'],
      ['Anti-Harassment Policy',               'HR',         '220 KB', '2024-01-05'],
      ['Office Working Hours & WFH Guidelines','Operations', '145 KB', '2024-02-20'],
    ];
    for (const d of policyDocs) {
      await db.execute('INSERT IGNORE INTO policy_documents (title, category, file_size, updated_on) VALUES (?, ?, ?, ?)', d);
    }

    // Seed sample notices
    const sampleNotices = [
      ['Office Closed – Public Holiday',   'The office will remain closed on account of the public holiday. Essential staff on rotation.', 0],
      ['Q1 Performance Review Scheduled',  'All employees are requested to complete self-assessments by month end. Reviews begin next week.', 1],
      ['New WFH Policy Effective April 1', 'Updated work-from-home guidelines are now in effect. Please review the policy document.', 0],
    ];
    for (const n of sampleNotices) {
      await db.execute('INSERT IGNORE INTO notices (title, body, is_urgent) VALUES (?, ?, ?)', n);
    }

    console.log('✅ Sample data seeded');
  } catch (error) {
    console.error('Error seeding data:', error);
  }
}

// ── Sync plain-text passwords → bcrypt on startup ─────────────────────────────
// Handles the case where the DB was imported from hrms_db.sql which stores
// passwords as plain text. Also normalises legacy 'test1234' → 'test123'
// so all demo accounts share the same password.
async function syncPasswords() {
  try {
    const [rows] = await db.execute(
      `SELECT id, email, password FROM users WHERE password NOT LIKE '$2%'`
    );
    if (rows.length === 0) {
      console.log('✅ All passwords already hashed');
      return;
    }
    console.log(`🔑 Hashing ${rows.length} plain-text password(s)...`);
    for (const row of rows) {
      // Normalise legacy test1234 → test123 so all demo accounts match
      const plainPwd = row.password === 'test1234' ? 'test123' : row.password;
      const hashed = await bcrypt.hash(plainPwd, 10);
      await db.execute('UPDATE users SET password = ? WHERE id = ?', [hashed, row.id]);
      console.log(`   ✔ ${row.email}`);
    }
    console.log('✅ Password sync complete');
  } catch (err) {
    console.error('❌ syncPasswords error:', err.message);
  }
}

// ── JWT Middleware ─────────────────────────────────────────────────────────────
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access token required' });
  jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', (err, user) => {
    if (err) {
      // Distinguish expired tokens (TokenExpiredError) from truly invalid ones
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Session expired. Please log in again.', code: 'TOKEN_EXPIRED' });
      }
      return res.status(403).json({ message: 'Invalid token. Please log in again.', code: 'TOKEN_INVALID' });
    }
    req.user = user;
    next();
  });
};

// ── Multer ─────────────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Multi-field upload for employee onboarding (profile + cert images + docs)
const uploadEmployeeFiles = upload.fields([
  { name: 'profileImage',        maxCount: 1 },
  { name: 'google_review_image', maxCount: 1 },
  { name: 'ppt_file',            maxCount: 1 },
  { name: 'cert_image_0', maxCount: 1 }, { name: 'cert_image_1', maxCount: 1 },
  { name: 'cert_image_2', maxCount: 1 }, { name: 'cert_image_3', maxCount: 1 },
  { name: 'cert_image_4', maxCount: 1 }, { name: 'cert_image_5', maxCount: 1 },
]);

// ── Auth ───────────────────────────────────────────────────────────────────────
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const [users] = await db.execute(
      `SELECT u.id, u.employee_id, u.email, u.password, u.first_name, u.last_name,
              u.role, u.status, d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.email = ? AND u.status = 'active'
       LIMIT 1`,
      [email]
    );

    if (!users.length) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = users[0];

    // Support both plain-text passwords (existing hrms_db: test123)
    // and bcrypt-hashed passwords (newly onboarded users)
    let passwordValid = false;
    const isBcrypt = user.password && user.password.startsWith('$2');
    if (isBcrypt) {
      passwordValid = await bcrypt.compare(password, user.password);
    } else {
      passwordValid = (password === user.password);
    }

    if (!passwordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, employeeId: user.employee_id },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id:              user.id,
        email:           user.email,
        first_name:      user.first_name,
        last_name:       user.last_name,
        role:            user.role,
        department_name: user.department_name,
        employee_id:     user.employee_id,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Dashboard ──────────────────────────────────────────────────────────────────

// ── Emergency password reset (dev only) ───────────────────────────────────────
// POST /api/auth/reset-password  { email, newPassword }
// Remove or guard this route before going to production.
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword)
      return res.status(400).json({ message: 'email and newPassword are required' });
    const hashed = await bcrypt.hash(newPassword, 10);
    const [r] = await db.execute(
      'UPDATE users SET password = ?, updated_at = NOW() WHERE email = ?',
      [hashed, email]
    );
    if (r.affectedRows === 0)
      return res.status(404).json({ message: 'No user found with that email' });
    res.json({ message: `Password updated for ${email}` });
  } catch (err) {
    console.error('reset-password error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const [[ec]] = await db.execute('SELECT COUNT(*) as count FROM users WHERE status="active"');
    const [[dc]] = await db.execute('SELECT COUNT(*) as count FROM departments');
    const [[lc]] = await db.execute('SELECT COUNT(*) as count FROM leave_requests WHERE status="pending"');
    const [[ac]] = await db.execute('SELECT COUNT(*) as count FROM attendance_requests WHERE status="pending"');

    // Recent Activities
    const [leaveActs] = await db.execute(`
      SELECT CONCAT(u.first_name,' ',u.last_name) AS name, 'leave' AS type, lr.created_at AS ts
      FROM leave_requests lr JOIN users u ON lr.user_id = u.id
      ORDER BY lr.created_at DESC LIMIT 5`);
    const [attendActs] = await db.execute(`
      SELECT CONCAT(u.first_name,' ',u.last_name) AS name, 'attendance' AS type, ar.created_at AS ts
      FROM attendance_requests ar JOIN users u ON ar.user_id = u.id
      ORDER BY ar.created_at DESC LIMIT 5`);
    const [onboardActs] = await db.execute(`
      SELECT CONCAT(first_name,' ',last_name) AS name, 'onboard' AS type, created_at AS ts
      FROM employee_onboarding ORDER BY created_at DESC LIMIT 5`);

    const allActs = [...leaveActs, ...attendActs, ...onboardActs]
      .sort((a, b) => new Date(b.ts) - new Date(a.ts))
      .slice(0, 5)
      .map(a => {
        const diffMs  = Date.now() - new Date(a.ts).getTime();
        const diffMin = Math.floor(diffMs / 60000);
        const diffHr  = Math.floor(diffMin / 60);
        const diffDay = Math.floor(diffHr / 24);
        const timeAgo = diffDay >= 1 ? `${diffDay} day${diffDay > 1 ? 's' : ''} ago`
                      : diffHr  >= 1 ? `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`
                      : diffMin >= 1 ? `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`
                      : 'just now';
        const text = a.type === 'leave'      ? `${a.name} submitted a leave request`
                   : a.type === 'attendance' ? `${a.name} raised an attendance correction`
                   :                           `New employee onboarded — ${a.name}`;
        return { text, time: timeAgo, type: a.type };
      });

    // Pending Approvals
    const [pendingLeave] = await db.execute(`
      SELECT CONCAT(u.first_name,' ',u.last_name) AS name, 'Leave Request' AS type,
             DATE_FORMAT(lr.start_date,'%Y-%m-%d') AS date, lr.status
      FROM leave_requests lr JOIN users u ON lr.user_id = u.id
      WHERE lr.status = 'pending' ORDER BY lr.created_at DESC LIMIT 5`);
    const [pendingAttend] = await db.execute(`
      SELECT CONCAT(u.first_name,' ',u.last_name) AS name, 'Attendance Correction' AS type,
             DATE_FORMAT(ar.date,'%Y-%m-%d') AS date, ar.status
      FROM attendance_requests ar JOIN users u ON ar.user_id = u.id
      WHERE ar.status = 'pending' ORDER BY ar.created_at DESC LIMIT 5`);
    const pendingApprovals = [...pendingLeave, ...pendingAttend]
      .sort((a, b) => (b.date > a.date ? 1 : -1)).slice(0, 5);

    // Department Overview
    const [deptRows] = await db.execute(`
      SELECT d.name, COUNT(u.id) AS employee_count
      FROM departments d
      LEFT JOIN users u ON u.department_id = d.id AND u.status = 'active'
      GROUP BY d.id, d.name ORDER BY employee_count DESC`);

    res.json({
      totalEmployees:            ec.count,
      activeDepartments:         dc.count,
      pendingLeaveRequests:      lc.count,
      pendingAttendanceRequests: ac.count,
      recentActivities:          allActs,
      pendingApprovals:          pendingApprovals,
      departmentOverview:        deptRows,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Departments ────────────────────────────────────────────────────────────────
app.get('/api/departments', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT d.*, COUNT(u.id) as employee_count FROM departments d
      LEFT JOIN users u ON d.id = u.department_id AND u.status='active'
      GROUP BY d.id`);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

app.post('/api/departments', authenticateToken, async (req, res) => {
  try {
    const { name, description, head_of_department } = req.body;
    const [r] = await db.execute('INSERT INTO departments (name,description,head_of_department) VALUES (?,?,?)', [name, description, head_of_department]);
    const [[d]] = await db.execute('SELECT * FROM departments WHERE id=?', [r.insertId]);
    res.status(201).json(d);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

app.put('/api/departments/:id', authenticateToken, async (req, res) => {
  try {
    const { name, description, head_of_department } = req.body;
    await db.execute('UPDATE departments SET name=?,description=?,head_of_department=? WHERE id=?', [name, description, head_of_department, req.params.id]);
    const [[d]] = await db.execute('SELECT * FROM departments WHERE id=?', [req.params.id]);
    res.json(d);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

app.delete('/api/departments/:id', authenticateToken, async (req, res) => {
  try {
    const [[e]] = await db.execute('SELECT COUNT(*) as count FROM users WHERE department_id=?', [req.params.id]);
    if (e.count > 0) return res.status(400).json({ message: 'Cannot delete department with employees' });
    await db.execute('DELETE FROM departments WHERE id=?', [req.params.id]);
    res.json({ message: 'Department deleted successfully' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ── Employees ──────────────────────────────────────────────────────────────────

// GET — fetches from employee_onboarding table
app.get('/api/employees', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT e.*, d.name as department_name
      FROM employee_onboarding e
      LEFT JOIN departments d ON e.department_id = d.id
      ORDER BY e.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('GET /employees error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// POST — inserts into employee_onboarding (real 22-column schema only)
app.post('/api/employees', authenticateToken, async (req, res) => {
  try {
    const b      = req.body;
    const s      = (v) => (v !== undefined && v !== null && v !== '' ? String(v).trim() : null);
    const userId = req.user.id;

    const [result] = await db.execute(
      `INSERT INTO employee_onboarding (
        user_id, employee_id, category,
        first_name, last_name, email,
        gender, mobile_number, country,
        department_id, position,
        join_date, onboarding_status, completion_percentage, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', 100, NOW())`,
      [
        userId,
        s(b.employee_id),
        s(b.category) || 'employee',
        s(b.first_name),
        s(b.last_name),
        s(b.email),
        s(b.gender),
        s(b.mobile_number),
        s(b.country),
        b.department_id || null,
        s(b.position),
        s(b.join_date),
      ]
    );

    console.log('✅ Employee onboarded, id:', result.insertId);
    res.status(201).json({ message: 'Employee onboarded successfully!', id: result.insertId, employee_id: b.employee_id });

  } catch (err) {
    console.error('❌ POST /employees error:', err.message);
    if (err.code === 'ER_DUP_ENTRY') {
      if (err.message.includes('email'))       return res.status(400).json({ message: 'This email is already registered' });
      if (err.message.includes('employee_id')) return res.status(400).json({ message: 'Employee ID already exists — go back to Step 1 to regenerate' });
    }
    res.status(500).json({ message: 'Failed to save: ' + err.message });
  }
});

app.put('/api/employees/:id/status', authenticateToken, async (req, res) => {
  try {
    await db.execute('UPDATE employee_onboarding SET onboarding_status=?, updated_at=NOW() WHERE id=?', [req.body.status, req.params.id]);
    res.json({ message: 'Status updated' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ── Leave Types ────────────────────────────────────────────────────────────────
app.get('/api/leave-types', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM leave_types');
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ── Leave Requests ─────────────────────────────────────────────────────────────
app.get('/api/leave-requests', authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT lr.*, CONCAT(u.first_name,' ',u.last_name) as employee_name,
             u.employee_id, lt.name as leave_type_name,
             CONCAT(a.first_name,' ',a.last_name) as approved_by_name
      FROM leave_requests lr
      JOIN users u ON lr.user_id=u.id
      JOIN leave_types lt ON lr.leave_type_id=lt.id
      LEFT JOIN users a ON lr.approved_by=a.id
    `;
    const params = [];
    if (req.user.role === 'employee') { query += ' WHERE lr.user_id=?'; params.push(req.user.id); }
    query += ' ORDER BY lr.created_at DESC';
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

app.post('/api/leave-requests', authenticateToken, async (req, res) => {
  try {
    const { leave_type_id, start_date, end_date, reason, session_type } = req.body;
    const days = Math.ceil((new Date(end_date) - new Date(start_date)) / 86400000) + 1;
    const [r] = await db.execute(
      'INSERT INTO leave_requests (user_id,leave_type_id,start_date,end_date,days_requested,reason,session_type) VALUES (?,?,?,?,?,?,?)',
      [req.user.id, leave_type_id, start_date, end_date, days, reason, session_type || 'full_day']
    );
    res.status(201).json({ id: r.insertId, message: 'Leave request submitted' });
  } catch (err) {
    console.error('POST /api/leave-requests error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.put('/api/leave-requests/:id/status', authenticateToken, async (req, res) => {
  try {
    // Role guard — only admin or manager can approve/reject
    if (req.user.role === 'employee' || req.user.role === 'intern') {
      return res.status(403).json({ message: 'Only managers or admins can approve leave' });
    }

    const { status, comments } = req.body;

    // Validate status value
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'status must be approved or rejected' });
    }

    // Fetch the leave request to get details needed for balance update
    const [[lr]] = await db.execute(
      'SELECT * FROM leave_requests WHERE id = ?',
      [req.params.id]
    );
    if (!lr) return res.status(404).json({ message: 'Leave request not found' });

    // Update the status
    await db.execute(
      'UPDATE leave_requests SET status=?, approved_by=?, approved_at=NOW(), comments=? WHERE id=?',
      [status, req.user.id, comments || null, req.params.id]
    );

    // Update leave_balance using only existing columns: used_days and pending_days
    const year = new Date(lr.start_date).getFullYear();
    if (status === 'approved') {
      // Move days from pending -> used
      await db.execute(
        `UPDATE leave_balance
         SET used_days    = used_days + ?,
             pending_days = GREATEST(0, pending_days - ?)
         WHERE user_id = ? AND leave_type_id = ? AND year = ?`,
        [lr.days_requested, lr.days_requested, lr.user_id, lr.leave_type_id, year]
      );
    } else if (status === 'rejected') {
      // Remove from pending
      await db.execute(
        `UPDATE leave_balance
         SET pending_days = GREATEST(0, pending_days - ?)
         WHERE user_id = ? AND leave_type_id = ? AND year = ?`,
        [lr.days_requested, lr.user_id, lr.leave_type_id, year]
      );
    }

    res.json({ message: `Leave request ${status} successfully` });
  } catch (err) {
    console.error('PUT /api/leave-requests/:id/status error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── Holidays ───────────────────────────────────────────────────────────────────
app.get('/api/holidays', authenticateToken, async (req, res) => {
  try {
    let q = 'SELECT * FROM holidays', p = [];
    if (req.query.year) { q += ' WHERE year=?'; p.push(parseInt(req.query.year, 10)); }
    const [rows] = await db.execute(q + ' ORDER BY date ASC', p);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/holidays error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/holidays', authenticateToken, async (req, res) => {
  try {
    const { name, date, type, description } = req.body;
    const [r] = await db.execute('INSERT INTO holidays (name,date,type,year,description) VALUES (?,?,?,?,?)', [name, date, type, new Date(date).getFullYear(), description]);
    const [[h]] = await db.execute('SELECT * FROM holidays WHERE id=?', [r.insertId]);
    res.status(201).json(h);
  } catch (err) {
    console.error('POST /api/holidays error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/holidays/:id', authenticateToken, async (req, res) => {
  try {
    const { name, date, type, description } = req.body;
    await db.execute('UPDATE holidays SET name=?,date=?,type=?,year=?,description=? WHERE id=?', [name, date, type, new Date(date).getFullYear(), description, req.params.id]);
    const [[h]] = await db.execute('SELECT * FROM holidays WHERE id=?', [req.params.id]);
    res.json(h);
  } catch (err) {
    console.error('PUT /api/holidays error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/holidays/:id', authenticateToken, async (req, res) => {
  try {
    await db.execute('DELETE FROM holidays WHERE id=?', [req.params.id]);
    res.json({ message: 'Holiday deleted' });
  } catch (err) {
    console.error('DELETE /api/holidays error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// ── Attendance ─────────────────────────────────────────────────────────────────
app.get('/api/attendance-requests', authenticateToken, async (req, res) => {
  try {
    let rows;
    const baseSQL = `
      SELECT ar.*,
             CONCAT(u.first_name, ' ', u.last_name) AS employee_name,
             u.employee_id,
             CONCAT(a.first_name, ' ', a.last_name) AS approved_by_name,
             d.name AS department_name,
             CASE WHEN u.role='intern' THEN 'intern' WHEN u.role='trainee' THEN 'trainee' ELSE 'employee' END AS category
      FROM attendance_requests ar
      JOIN users u ON ar.user_id = u.id
      LEFT JOIN users a ON ar.approved_by = a.id
      LEFT JOIN departments d ON u.department_id = d.id
    `;
    if (['admin', 'manager'].includes(req.user.role)) {
      [rows] = await db.execute(baseSQL + ' ORDER BY ar.created_at DESC');
    } else {
      [rows] = await db.execute(baseSQL + ' WHERE ar.user_id = ? ORDER BY ar.created_at DESC', [req.user.id]);
    }
    res.json(rows);
  } catch (err) {
    console.error('GET /api/attendance-requests error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.post('/api/attendance-requests', authenticateToken, async (req, res) => {
  try {
    const { date, check_in, check_out, reason } = req.body;
    const [r] = await db.execute(
      'INSERT INTO attendance_requests (user_id,date,check_in,check_out,reason) VALUES (?,?,?,?,?)',
      [req.user.id, date, check_in, check_out, reason]
    );
    res.status(201).json({ id: r.insertId, message: 'Submitted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

app.put('/api/attendance-requests/:id/status', authenticateToken, async (req, res) => {
  try {
    if (!['admin', 'manager'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Only admin or manager can approve attendance requests' });
    }

    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'status must be approved or rejected' });
    }

    // 1. Update the attendance_requests row
    await db.execute(
      'UPDATE attendance_requests SET status=?,approved_by=?,approved_at=NOW() WHERE id=?',
      [status, req.user.id, req.params.id]
    );

    // 2. If approved → upsert into daily_attendance so the employee is marked present
    if (status === 'approved') {
      // Fetch the approved request details (we need user_id, date, check_in, check_out)
      const [[ar]] = await db.execute(
        'SELECT user_id, date, check_in, check_out FROM attendance_requests WHERE id = ?',
        [req.params.id]
      );

      if (ar) {
        // Normalise the date to YYYY-MM-DD string regardless of how MySQL returns it
        const dateStr = ar.date instanceof Date
          ? ar.date.toISOString().split('T')[0]
          : String(ar.date).split('T')[0];

        // Check if a daily_attendance row already exists for this user+date
        const [existing] = await db.execute(
          'SELECT id FROM daily_attendance WHERE user_id = ? AND date = ?',
          [ar.user_id, dateStr]
        );

        if (existing.length > 0) {
          // Row exists — update check_in/check_out and force status to 'present'
          await db.execute(
            `UPDATE daily_attendance
             SET check_in  = COALESCE(?, check_in),
                 check_out = COALESCE(?, check_out),
                 status    = 'present',
                 updated_at = NOW()
             WHERE user_id = ? AND date = ?`,
            [ar.check_in || null, ar.check_out || null, ar.user_id, dateStr]
          );
        } else {
          // No row yet — insert a fresh present record
          await db.execute(
            `INSERT INTO daily_attendance
               (user_id, date, check_in, check_out, status)
             VALUES (?, ?, ?, ?, 'present')`,
            [ar.user_id, dateStr, ar.check_in || null, ar.check_out || null]
          );
        }
      }
    }

    res.json({ message: `Request ${status}` });
  } catch (err) {
    console.error('PUT /api/attendance-requests/:id/status error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});


// ── Employee Onboarding (used by both manual onboarding form and Data Migration bulk import)
// Maps all CSV fields from DataMigration.tsx COLUMNS definitions into the correct DB columns:
//   - Resolves department name string → departments.id FK
//   - Saves skills, languages, prev_company, exp_years, exp_role to users row
//   - Saves department_id on both users and employee_onboarding
//   - Saves intern/trainee-specific fields (end_date, college_name, college_code,
//     internship_mode, stipend) to employee_onboarding
app.post('/api/onboarding', authenticateToken, async (req, res) => {
  console.log('📥 /api/onboarding body:', JSON.stringify(req.body, null, 2));

  try {
    const b = req.body;
    const s = (v) => (v !== undefined && v !== null && String(v).trim() !== '' ? String(v).trim() : null);
    const n = (v) => (v !== undefined && v !== null && v !== ''               ? parseFloat(v)      : null);

    // ── Field mapping — handles all column keys from DataMigration COLUMNS ────
    const empId    = s(b.emp_id)       || s(b.employee_id);
    const email    = s(b.email);
    const first    = s(b.first)        || s(b.first_name);
    const last     = s(b.last)         || s(b.last_name);
    const category = (s(b.emp_cat)     || s(b.category) || 'employee').toLowerCase();
    const mobile   = s(b.mobile)       || s(b.mobile_number);
    const gender   = s(b.gender);
    const country  = s(b.address)      || s(b.country);
    const position = s(b.position)     || s(b.dept) || null;
    const joinDate = s(b.join_date)    || s(b.joinDate);
    const salary   = n(b.salary);
    const plainPwd = s(b.password);

    // Employee-specific enrichment fields
    const skills      = s(b.skills);
    const languages   = s(b.languages);
    const prevCompany = s(b.prev_company);
    const expYears    = n(b.exp_years);
    const expRole     = s(b.exp_role);

    // Intern / Trainee-specific fields
    const endDate         = s(b.end_date);
    const collegeName     = s(b.college_name);
    const collegeCode     = s(b.college_code);
    const internshipMode  = s(b.internship_mode);
    const stipend         = s(b.stipend) ? (String(b.stipend).toLowerCase() === 'yes' ? 1 : 0) : 0;

    const role = category === 'intern'   ? 'intern'
               : category === 'trainee'  ? 'intern'   // trainees use the intern role enum value
               : category === 'manager'  ? 'manager'
               : 'employee';

    // ── Validate required fields ──────────────────────────────────────────────
    if (!empId)    return res.status(400).json({ message: 'Employee ID is required.' });
    if (!email)    return res.status(400).json({ message: 'Email is required.' });
    if (!first)    return res.status(400).json({ message: 'First name is required.' });
    if (!last)     return res.status(400).json({ message: 'Last name is required.' });
    if (!plainPwd) return res.status(400).json({ message: 'Password is required.' });

    // ── STEP 1: Resolve department name → department_id ───────────────────────
    // The CSV sends the department as a plain name string (e.g. "Information Technology").
    // We look it up; if not found we insert it on-the-fly so the FK is always satisfied.
    let departmentId = null;
    const deptName = s(b.department) || s(b.dept_name);
    if (deptName) {
      const [[existingDept]] = await db.execute(
        'SELECT id FROM departments WHERE name = ? LIMIT 1',
        [deptName]
      );
      if (existingDept) {
        departmentId = existingDept.id;
      } else {
        // Auto-create the department so the import never fails on an unknown dept
        const [newDept] = await db.execute(
          'INSERT INTO departments (name, description) VALUES (?, ?)',
          [deptName, `Auto-created during data migration`]
        );
        departmentId = newDept.insertId;
        console.log(`🏢 Auto-created department "${deptName}" id:${departmentId}`);
      }
    }

    console.log('📋 Mapped:', { empId, email, first, last, category, role, mobile, gender, departmentId, position, joinDate, salary });

    // ── STEP 2: Hash the password ─────────────────────────────────────────────
    const hashedPassword = await bcrypt.hash(plainPwd, 10);
    console.log('🔒 Password hashed');

    // ── STEP 3: INSERT into users ─────────────────────────────────────────────
    let newUserId;
    try {
      const [userResult] = await db.execute(
        `INSERT INTO users
           (employee_id, email, password, first_name, last_name,
            role, department_id, position, join_date, salary, status,
            phone, skills)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
        [
          empId,
          email,
          hashedPassword,
          first,
          last,
          role,
          departmentId,
          position,
          joinDate   || null,
          salary     || null,
          mobile     || null,
          skills     || null,
        ]
      );
      newUserId = userResult.insertId;
      console.log('✅ users row created, id:', newUserId);
    } catch (userErr) {
      if (userErr.code === 'ER_DUP_ENTRY') {
        if (userErr.message.includes('email'))
          return res.status(400).json({ message: 'This email is already registered.' });
        if (userErr.message.includes('employee_id'))
          return res.status(400).json({ message: 'Employee ID already exists.' });
        return res.status(400).json({ message: 'Duplicate user entry: ' + userErr.message });
      }
      throw userErr;
    }

    // ── STEP 4: INSERT into employee_onboarding ───────────────────────────────
    console.log('📝 Inserting employee_onboarding, user_id:', newUserId);
    const [result] = await db.execute(
      `INSERT INTO employee_onboarding
         (user_id, employee_id, category,
          first_name, last_name, email,
          gender, mobile_number, country,
          department_id, position, join_date,
          end_date, college_name, college_code,
          internship_mode, stipend,
          skills, languages, prev_company, exp_years, exp_role,
          onboarding_status, completion_percentage, completed_at)
       VALUES
         (?, ?, ?,
          ?, ?, ?,
          ?, ?, ?,
          ?, ?, ?,
          ?, ?, ?,
          ?, ?,
          ?, ?, ?, ?, ?,
          'completed', 100, NOW())`,
      [
        newUserId,
        empId,
        category,
        first,
        last,
        email,
        gender        || null,
        mobile        || null,
        country       || null,
        departmentId,
        position      || null,
        joinDate      || null,
        endDate       || null,
        collegeName   || null,
        collegeCode   || null,
        internshipMode|| null,
        stipend,
        skills        || null,
        languages     || null,
        prevCompany   || null,
        expYears      || null,
        expRole       || null,
      ]
    );

    console.log('✅ employee_onboarding saved! insertId:', result.insertId);

    return res.status(201).json({
      message:       'Employee onboarded successfully! Login credentials saved.',
      id:            result.insertId,
      user_id:       newUserId,
      employee_id:   empId,
      department_id: departmentId,
    });

  } catch (err) {
    console.error('❌ /api/onboarding ERROR:', err.message);
    console.error('   Stack:', err.stack);

    if (err.code === 'ER_DUP_ENTRY') {
      if (err.message.includes('email'))
        return res.status(400).json({ message: 'This email is already registered.' });
      if (err.message.includes('employee_id'))
        return res.status(400).json({ message: 'Employee ID already exists.' });
      return res.status(400).json({ message: 'Duplicate entry: ' + err.message });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2')
      return res.status(500).json({ message: 'FK error: ' + err.message });
    if (err.code === 'ER_BAD_FIELD_ERROR')
      return res.status(500).json({ message: 'DB schema mismatch: ' + err.message });

    return res.status(500).json({ message: 'Failed to save: ' + err.message });
  }
});

// ── Send Credentials Email ─────────────────────────────────────────────────────
app.post('/api/send-credentials', async (req, res) => {
  const { to, name, username, password, emp_id, dept, joinDate } = req.body;

  if (!to || !username || !password) {
    return res.status(400).json({ error: 'Missing required fields: to, username, password' });
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8"/>
      <style>
        body        { font-family:'Segoe UI',Arial,sans-serif; background:#f5ede8; margin:0; padding:20px; }
        .container  { max-width:520px; margin:0 auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(160,80,40,.12); }
        .header     { background:linear-gradient(135deg,#f97316,#fb923c); padding:32px 28px; text-align:center; }
        .header h1  { color:#fff; margin:0; font-size:22px; }
        .header p   { color:rgba(255,255,255,.85); margin:6px 0 0; font-size:14px; }
        .body       { padding:28px; }
        .cred-box   { background:#fdf6f0; border:1px solid rgba(249,115,22,.2); border-radius:12px; padding:20px; margin:20px 0; }
        .cred-label { font-size:12px; font-weight:700; color:#b08878; text-transform:uppercase; letter-spacing:.06em; margin-bottom:4px; }
        .cred-value { font-family:'Courier New',monospace; font-size:20px; font-weight:800; color:#f97316; letter-spacing:.06em; }
        .pwd-value  { color:#8b5cf6; }
        .divider    { border:none; border-top:1px solid rgba(180,120,80,.15); margin:16px 0; }
        .info-row   { font-size:13px; color:#7c5a4a; margin-bottom:8px; }
        .info-label { font-weight:700; color:#5a3a2a; }
        .warning    { background:#fff7ed; border:1px solid rgba(249,115,22,.25); border-radius:10px; padding:14px; margin-top:20px; font-size:13px; color:#c2410c; font-weight:600; }
        .footer     { background:#fdf6f0; padding:18px 28px; text-align:center; font-size:12px; color:#b08878; border-top:1px solid rgba(180,120,80,.1); }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to the Team!</h1>
          <p>Your HRMS account has been created</p>
        </div>
        <div class="body">
          <p style="font-size:16px;color:#2d1a10;">Hi <strong>${name}</strong>,</p>
          <p style="font-size:14px;color:#5a3a2a;line-height:1.7;">
            Your employee registration is complete. Below are your login credentials for the HRMS portal.
            Keep them safe and do not share them with anyone.
          </p>
          <div class="cred-box">
            <div class="cred-label">Username (Employee ID)</div>
            <div class="cred-value">${username}</div>
            <hr class="divider"/>
            <div class="cred-label">Password</div>
            <div class="cred-value pwd-value">${password}</div>
          </div>
          <hr class="divider"/>
          <p style="font-size:13px;font-weight:700;color:#5a3a2a;margin-bottom:10px;">Your Details</p>
          <div class="info-row"><span class="info-label">Employee ID: </span>${emp_id || username}</div>
          <div class="info-row"><span class="info-label">Department: </span>${dept || 'Not specified'}</div>
          <div class="info-row"><span class="info-label">Joining Date: </span>${joinDate || 'Not specified'}</div>
          <div class="warning">
            ⚠ Please change your password after your first login for security.
          </div>
        </div>
        <div class="footer">
          This is an automated email from the HRMS system. Do not reply to this email.
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    await emailTransporter.sendMail({
      from:    process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject: `Welcome ${name} — Your HRMS Login Credentials (${username})`,
      html,
    });
    console.log('✅ Credentials email sent to', to);
    res.json({ success: true, message: `Credentials sent to ${to}` });
  } catch (err) {
    console.error('❌ Email send error:', err.message);
    res.status(500).json({ error: 'Failed to send email', details: err.message });
  }
});


// ══════════════════════════════════════════════════════════════════════════════
// ── Employee Profile ─────────────────────────────────────────────────────────
// GET  /api/profile          — get logged-in employee's full profile
// PUT  /api/profile          — update editable profile fields
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const [[user]] = await db.execute(
      `SELECT u.id, u.employee_id, u.email, u.first_name, u.last_name,
              u.role, u.position, u.join_date, u.salary, u.status,
              u.profile_image, u.phone, u.address, u.linkedin, u.github,
              u.skills, u.about_me, u.emergency_contact,
              d.name AS department_name,
              CONCAT(m.first_name,' ',m.last_name) AS manager_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       LEFT JOIN users m ON u.reporting_manager_id = m.id
       WHERE u.id = ?`,
      [req.user.id]
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('GET /api/profile error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { first_name, last_name, email, phone, address, linkedin, github, skills, about_me, emergency_contact } = req.body;

    // Validate email uniqueness if being changed
    if (email) {
      const [[existing]] = await db.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, req.user.id]
      );
      if (existing) {
        return res.status(400).json({ message: 'This email is already in use by another account.' });
      }
    }

    await db.execute(
      `UPDATE users
       SET first_name=COALESCE(NULLIF(?,  ''), first_name),
           last_name =COALESCE(NULLIF(?,  ''), last_name),
           email     =COALESCE(NULLIF(?,  ''), email),
           phone=?, address=?, linkedin=?, github=?, skills=?, about_me=?,
           emergency_contact=?,
           updated_at=NOW()
       WHERE id=?`,
      [
        first_name || null,
        last_name  || null,
        email      || null,
        phone    || null,
        address  || null,
        linkedin || null,
        github   || null,
        skills   || null,
        about_me           || null,
        emergency_contact  || null,
        req.user.id,
      ]
    );

    const [[updated]] = await db.execute(
      `SELECT u.id, u.employee_id, u.email, u.first_name, u.last_name,
              u.role, u.position, u.join_date, u.salary, u.status,
              u.profile_image, u.phone, u.address, u.linkedin, u.github,
              u.skills, u.about_me, u.emergency_contact,
              d.name AS department_name,
              CONCAT(m.first_name,' ',m.last_name) AS manager_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       LEFT JOIN users m ON u.reporting_manager_id = m.id
       WHERE u.id = ?`,
      [req.user.id]
    );
    res.json(updated);
  } catch (err) {
    console.error('PUT /api/profile error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Salary ───────────────────────────────────────────────────────────────────
// GET /api/salary          — get logged-in employee's salary breakdown
// GET /api/salary/history  — get payslip history (last 12 months)
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/salary', authenticateToken, async (req, res) => {
  try {
    const [[user]] = await db.execute(
      `SELECT u.employee_id, u.first_name, u.last_name,
              u.salary, u.basic_salary, u.hra,
              u.transport_allowance, u.medical_allowance, u.special_allowance,
              u.pf_deduction, u.tax_deduction, u.other_deductions
       FROM users u WHERE u.id = ?`,
      [req.user.id]
    );
    if (!user) return res.status(404).json({ message: 'User not found' });

    const gross      = parseFloat(user.salary) || 0;
    const basic      = parseFloat(user.basic_salary) || Math.round(gross * 0.40);
    const hra        = parseFloat(user.hra) || Math.round(gross * 0.20);
    const transport  = parseFloat(user.transport_allowance) || 3000;
    const medical    = parseFloat(user.medical_allowance)   || 2500;
    const special    = parseFloat(user.special_allowance)   || Math.max(0, gross - basic - hra - transport - medical);
    const pf         = parseFloat(user.pf_deduction)   || Math.round(basic * 0.12);
    const tax        = parseFloat(user.tax_deduction)   || 0;
    const other      = parseFloat(user.other_deductions)|| 0;
    const totalDed   = pf + tax + other;
    const net        = gross - totalDed;

    res.json({
      employeeId:   user.employee_id,
      employeeName: `${user.first_name} ${user.last_name}`,
      salaryMonth:  new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
      lastCreditedDate: new Date(new Date().getFullYear(), new Date().getMonth(), 28).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      grossSalary:  gross,
      basicSalary:  basic,
      hra,
      allowances:   { transport, medical, special },
      deductions:   { pf, tax, other },
      netSalary:    net,
    });
  } catch (err) {
    console.error('GET /api/salary error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.get('/api/salary/history', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM payslip_history WHERE user_id = ? ORDER BY year DESC, month DESC LIMIT 12',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    // Table may not exist yet — return empty array gracefully
    res.json([]);
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Salary Master (admin CRUD) ────────────────────────────────────────────────
// GET    /api/salary-master/users-list — all real users from users table (for dropdown)
// GET    /api/salary-master         — list all records (admin/manager)
// POST   /api/salary-master         — add new salary record
// PUT    /api/salary-master/:id     — update salary fields
// DELETE /api/salary-master/:id     — delete a record
// ══════════════════════════════════════════════════════════════════════════════

// ── Dedicated endpoint: fetch users from the 'users' table for the Employee ID dropdown ──
// This is separate from /api/employees which queries employee_onboarding (may be empty)
app.get('/api/salary-master/users-list', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.employee_id, u.first_name, u.last_name,
              u.position, u.status, d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       ORDER BY u.employee_id ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/salary-master/users-list error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.get('/api/salary-master', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM salary_master ORDER BY created_at DESC`
    );
    // Tag salary_master rows so the frontend can distinguish them from users-table rows
    const masterRows = rows.map(r => ({ ...r, _source: 'salary_master' }));

    // Also pull real users with a salary value — shown when no salary_master entry exists yet
    const [userRows] = await db.execute(
      `SELECT u.id, u.employee_id, u.first_name, u.last_name, u.position, u.status,
              u.salary, u.basic_salary, u.hra, u.transport_allowance,
              u.medical_allowance, u.special_allowance, u.pf_deduction,
              u.tax_deduction, u.other_deductions, d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.salary > 0
       ORDER BY u.first_name`
    );
    // Tag users rows and mark them as not yet in salary_master
    const usersMapped = userRows.map(r => ({ ...r, _source: 'users' }));

    // Merge: salary_master records take priority; fill remaining from users
    const masterIds = new Set(rows.map(r => r.employee_id));
    const combined = [
      ...masterRows,
      ...usersMapped.filter(u => !masterIds.has(u.employee_id)),
    ];
    res.json(combined);
  } catch (err) {
    console.error('GET /api/salary-master error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.post('/api/salary-master', authenticateToken, async (req, res) => {
  try {
    const {
      employee_id, first_name, last_name, department_name, position, status,
      basic_salary, hra, transport_allowance, medical_allowance, special_allowance,
      pf_deduction, tax_deduction, other_deductions,
    } = req.body;
    if (!employee_id || !first_name || !last_name)
      return res.status(400).json({ message: 'employee_id, first_name and last_name are required' });
    // Prevent duplicate entry for the same employee_id
    const [[existing]] = await db.execute(
      'SELECT id FROM salary_master WHERE employee_id = ?', [employee_id]
    );
    if (existing)
      return res.status(409).json({ message: `Salary record for ${employee_id} already exists. Use Edit to update it.` });
    const [r] = await db.execute(
      `INSERT INTO salary_master
        (employee_id, first_name, last_name, department_name, position, status,
         basic_salary, hra, transport_allowance, medical_allowance, special_allowance,
         pf_deduction, tax_deduction, other_deductions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employee_id, first_name, last_name,
        department_name || null, position || null, status || 'active',
        parseFloat(basic_salary) || 0, parseFloat(hra) || 0,
        parseFloat(transport_allowance) || 0, parseFloat(medical_allowance) || 0,
        parseFloat(special_allowance) || 0, parseFloat(pf_deduction) || 0,
        parseFloat(tax_deduction) || 0, parseFloat(other_deductions) || 0,
      ]
    );
    const [[row]] = await db.execute('SELECT * FROM salary_master WHERE id = ?', [r.insertId]);
    res.status(201).json({ message: 'Salary record added', record: row });
  } catch (err) {
    console.error('POST /api/salary-master error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.put('/api/salary-master/:id', authenticateToken, async (req, res) => {
  try {
    // Auth check: any authenticated user can update via this HRMS
    const { id } = req.params;
    const {
      basic_salary, hra, transport_allowance, medical_allowance, special_allowance,
      pf_deduction, tax_deduction, other_deductions,
    } = req.body;
    await db.execute(
      `UPDATE salary_master SET
        basic_salary = ?, hra = ?, transport_allowance = ?, medical_allowance = ?,
        special_allowance = ?, pf_deduction = ?, tax_deduction = ?, other_deductions = ?
       WHERE id = ?`,
      [
        parseFloat(basic_salary) || 0, parseFloat(hra) || 0,
        parseFloat(transport_allowance) || 0, parseFloat(medical_allowance) || 0,
        parseFloat(special_allowance) || 0, parseFloat(pf_deduction) || 0,
        parseFloat(tax_deduction) || 0, parseFloat(other_deductions) || 0,
        id,
      ]
    );
    const [[row]] = await db.execute('SELECT * FROM salary_master WHERE id = ?', [id]);
    res.json({ message: 'Salary updated', record: row });
  } catch (err) {
    console.error('PUT /api/salary-master error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.delete('/api/salary-master/:id', authenticateToken, async (req, res) => {
  try {
    // Auth check: any authenticated user can delete via this HRMS
    const { id } = req.params;
    // Only delete from salary_master (user rows are sourced from users table, not deletable here)
    const [result] = await db.execute('DELETE FROM salary_master WHERE id = ?', [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Record not found in salary_master (user-table records cannot be deleted here)' });
    res.json({ message: 'Salary record deleted' });
  } catch (err) {
    console.error('DELETE /api/salary-master error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Benefits ─────────────────────────────────────────────────────────────────
// GET  /api/benefits         — list employee's benefits
// POST /api/benefits/request — submit a benefit request
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/benefits', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM employee_benefits WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    // Table may not exist yet — return default benefits
    res.json([
      { id: 1, name: 'Health Insurance', type: 'Medical',   status: 'Active',    coverage: '₹5,00,000'  },
      { id: 2, name: 'Dental Insurance', type: 'Medical',   status: 'Active',    coverage: '₹1,00,000'  },
      { id: 3, name: 'Life Insurance',   type: 'Insurance', status: 'Active',    coverage: '₹10,00,000' },
      { id: 4, name: 'Paid Time Off',    type: 'Leave',     status: 'Available', coverage: '21 days'    },
    ]);
  }
});

app.post('/api/benefits/request', authenticateToken, async (req, res) => {
  try {
    const { benefit_type, reason, urgency } = req.body;
    if (!benefit_type || !reason) return res.status(400).json({ message: 'benefit_type and reason are required' });
    const [r] = await db.execute(
      `INSERT INTO benefit_requests (user_id, benefit_type, reason, urgency, status, created_at)
       VALUES (?, ?, ?, ?, 'pending', NOW())`,
      [req.user.id, benefit_type, reason, urgency || 'normal']
    );
    res.status(201).json({ message: 'Benefit request submitted successfully', id: r.insertId });
  } catch (err) {
    console.error('POST /api/benefits/request error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Attendance — mark present with GPS location ───────────────────────────────
// POST /api/attendance/mark  — mark attendance (check-in or check-out)
// GET  /api/attendance/today — get today's attendance for logged-in employee
// GET  /api/attendance/monthly — get monthly stats
// ══════════════════════════════════════════════════════════════════════════════
// POST /api/attendance/mark  — mark attendance (check-in or check-out)
// GET  /api/attendance/today — get today's attendance for logged-in employee
// GET  /api/attendance/monthly — get monthly stats
// ══════════════════════════════════════════════════════════════════════════════
app.post('/api/attendance/mark', authenticateToken, async (req, res) => {
  try {
    const { type, latitude, longitude, address, accuracy } = req.body;

    // Validate GPS coordinates are present and sensible
    if (latitude == null || longitude == null) {
      return res.status(400).json({ message: 'GPS coordinates are required to mark attendance' });
    }
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ message: 'Invalid GPS coordinates' });
    }

    // Use server time in IST (UTC+5:30) so date is always correct for India
    const nowUTC  = new Date();
    const nowIST  = new Date(nowUTC.getTime() + (5.5 * 60 * 60 * 1000));
    const today   = nowIST.toISOString().split('T')[0];               // YYYY-MM-DD
    const nowTime = nowIST.toISOString().split('T')[1].split('.')[0]; // HH:MM:SS

    // Find the most recent open session (check_in exists, check_out is NULL) for today
    const [openRows] = await db.execute(
      `SELECT id, check_in FROM daily_attendance
       WHERE user_id = ? AND date = ? AND check_out IS NULL
       ORDER BY id DESC LIMIT 1`,
      [req.user.id, today]
    );

    if (openRows.length > 0) {
      // ── Check-out: close the most recent open session ─────────────────────
      const openRow = openRows[0];
      await db.execute(
        `UPDATE daily_attendance
         SET check_out=?, check_out_lat=?, check_out_lng=?,
             check_out_address=?, check_out_accuracy=?, updated_at=NOW()
         WHERE id=?`,
        [nowTime, lat, lng, address || null, accuracy ? Math.round(accuracy) : null, openRow.id]
      );
      return res.json({
        message:   'Check-out recorded',
        type:      'checkout',
        time:      nowTime,
        date:      today,
        check_in:  openRow.check_in,
        latitude:  lat,
        longitude: lng,
        address:   address || null,
        accuracy:  accuracy ? Math.round(accuracy) : null,
      });

    } else {
      // ── Check-in: always INSERT a brand-new row ───────────────────────────
      // Covers first login of the day, or every re-login after a previous logout
      const [result] = await db.execute(
        `INSERT INTO daily_attendance
           (user_id, date, check_in, check_in_lat, check_in_lng, check_in_address, check_in_accuracy, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'present')`,
        [req.user.id, today, nowTime, lat, lng, address || null, accuracy ? Math.round(accuracy) : null]
      );
      return res.status(201).json({
        message:   'Check-in recorded',
        type:      'checkin',
        time:      nowTime,
        date:      today,
        id:        result.insertId,
        latitude:  lat,
        longitude: lng,
        address:   address || null,
        accuracy:  accuracy ? Math.round(accuracy) : null,
        status:    'present',
      });
    }
  } catch (err) {
    console.error('POST /api/attendance/mark error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.get('/api/attendance/today', authenticateToken, async (req, res) => {
  try {
    // IST date (UTC+5:30) — same logic as /mark
    const nowIST = new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000));
    const today  = nowIST.toISOString().split('T')[0];
    // Return the most recent row for today (latest check-in session)
    const [rows] = await db.execute(
      'SELECT * FROM daily_attendance WHERE user_id = ? AND date = ? ORDER BY id DESC LIMIT 1',
      [req.user.id, today]
    );
    res.json(rows[0] || null);
  } catch (err) {
    res.json(null);
  }
});

app.get('/api/attendance/monthly', authenticateToken, async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7); // YYYY-MM
    const [rows] = await db.execute(
      `SELECT date, status, check_in, check_out FROM daily_attendance
       WHERE user_id = ? AND DATE_FORMAT(date, '%Y-%m') = ?
       ORDER BY date ASC`,
      [req.user.id, month]
    );
    const stats = {
      presentDays: rows.filter((r) => r.status === 'present').length,
      absentDays:  rows.filter((r) => r.status === 'absent').length,
      leaveDays:   rows.filter((r) => r.status === 'leave').length,
      holidayDays: rows.filter((r) => r.status === 'holiday').length,
      totalDays:   rows.length,
      records:     rows,
    };
    res.json(stats);
  } catch (err) {
    res.json({ presentDays: 0, absentDays: 0, leaveDays: 0, holidayDays: 0, totalDays: 0, records: [] });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Admin: All Employees Attendance Report ─────────────────────────────────
// GET /api/attendance/all-report?month=YYYY-MM
// Returns one row per (user, date) for all employees in the given month.
// Only admin/manager can call this; employees get their own data only.
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/attendance/all-report', authenticateToken, async (req, res) => {
  try {
    const monthParam = req.query.month || new Date().toISOString().slice(0, 7);
    let rows;

    const baseSQL = `
      SELECT da.id, da.user_id, da.date, da.check_in, da.check_out, da.status,
             u.employee_id,
             CONCAT(u.first_name, ' ', u.last_name) AS employee_name,
             d.name AS department_name,
             CASE
               WHEN u.role = 'intern'  THEN 'intern'
               WHEN u.role = 'trainee' THEN 'trainee'
               ELSE 'employee'
             END AS category
      FROM daily_attendance da
      JOIN users u ON da.user_id = u.id
      LEFT JOIN departments d ON u.department_id = d.id
    `;

    if (['admin', 'manager'].includes(req.user.role)) {
      [rows] = await db.execute(
        baseSQL + " WHERE DATE_FORMAT(da.date, '%Y-%m') = ? ORDER BY da.date DESC, u.first_name ASC",
        [monthParam]
      );
    } else {
      [rows] = await db.execute(
        baseSQL + " WHERE da.user_id = ? AND DATE_FORMAT(da.date, '%Y-%m') = ? ORDER BY da.date DESC",
        [req.user.id, monthParam]
      );
    }

    const formatted = rows.map((r) => ({
      ...r,
      date:      r.date ? (r.date instanceof Date ? r.date.toISOString().split('T')[0] : String(r.date).split('T')[0]) : null,
      check_in:  r.check_in  ? String(r.check_in).substring(0, 5)  : null,
      check_out: r.check_out ? String(r.check_out).substring(0, 5) : null,
    }));

    res.json(formatted);
  } catch (err) {
    console.error('GET /api/attendance/all-report error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Admin: Per-Employee Monthly Attendance Stats ───────────────────────────
// GET /api/attendance/all-stats?month=YYYY-MM
// Returns one summary row per employee: present, absent, late, workdays.
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/attendance/all-stats', authenticateToken, async (req, res) => {
  try {
    const monthParam = req.query.month || new Date().toISOString().slice(0, 7);
    const isAdminOrManager = ['admin', 'manager'].includes(req.user.role);
    let rows;

    const statsSQL = `
      SELECT
        u.id AS user_id,
        u.employee_id,
        CONCAT(u.first_name, ' ', u.last_name) AS employee_name,
        d.name AS department_name,
        CASE
          WHEN u.role = 'intern'    THEN 'intern'
          WHEN u.role = 'trainee'   THEN 'trainee'
          ELSE 'employee'
        END AS category,
        COALESCE(SUM(CASE WHEN da.status = 'present' THEN 1 ELSE 0 END), 0) AS present,
        COALESCE(SUM(CASE WHEN da.status = 'late'    THEN 1 ELSE 0 END), 0) AS late,
        COALESCE(SUM(CASE WHEN da.status = 'absent'  THEN 1 ELSE 0 END), 0) AS absent,
        COALESCE(COUNT(da.id), 0) AS workdays
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN daily_attendance da
        ON da.user_id = u.id AND DATE_FORMAT(da.date, '%Y-%m') = ?
    `;

    if (isAdminOrManager) {
      [rows] = await db.execute(
        statsSQL + " WHERE u.status = 'active' AND u.role NOT IN ('admin','manager') GROUP BY u.id, u.employee_id, u.first_name, u.last_name, d.name, u.role ORDER BY u.first_name",
        [monthParam]
      );
    } else {
      [rows] = await db.execute(
        statsSQL + " WHERE u.status = 'active' AND u.id = ? GROUP BY u.id, u.employee_id, u.first_name, u.last_name, d.name, u.role ORDER BY u.first_name",
        [monthParam, req.user.id]
      );
    }

    res.json(rows);
  } catch (err) {
    console.error('GET /api/attendance/all-stats error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Employee Update (edit employee info) ──────────────────────────────────
// PUT /api/employees/:id
// Updates first_name, last_name, email, position, join_date in
// both employee_onboarding AND users tables.
// ══════════════════════════════════════════════════════════════════════════════
app.put('/api/employees/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, position, join_date } = req.body;

    // Update employee_onboarding
    await db.execute(
      `UPDATE employee_onboarding
       SET first_name  = COALESCE(NULLIF(?, ''), first_name),
           last_name   = COALESCE(NULLIF(?, ''), last_name),
           email       = COALESCE(NULLIF(?, ''), email),
           position    = COALESCE(NULLIF(?, ''), position),
           join_date   = COALESCE(NULLIF(?, ''), join_date),
           updated_at  = NOW()
       WHERE id = ?`,
      [first_name || null, last_name || null, email || null, position || null, join_date || null, id]
    );

    // Also update the linked users row via user_id FK
    await db.execute(
      `UPDATE users u
       INNER JOIN employee_onboarding eo ON eo.user_id = u.id
       SET u.first_name = COALESCE(NULLIF(?, ''), u.first_name),
           u.last_name  = COALESCE(NULLIF(?, ''), u.last_name),
           u.email      = COALESCE(NULLIF(?, ''), u.email),
           u.position   = COALESCE(NULLIF(?, ''), u.position),
           u.join_date  = COALESCE(NULLIF(?, ''), u.join_date),
           u.updated_at = NOW()
       WHERE eo.id = ?`,
      [first_name || null, last_name || null, email || null, position || null, join_date || null, id]
    );

    const [[updated]] = await db.execute(
      `SELECT e.*, d.name AS department_name
       FROM employee_onboarding e
       LEFT JOIN departments d ON e.department_id = d.id
       WHERE e.id = ?`,
      [id]
    );

    res.json({ message: 'Employee updated successfully', employee: updated });
  } catch (err) {
    console.error('PUT /api/employees/:id error:', err.message);
    if (err.code === 'ER_DUP_ENTRY' && err.message.includes('email')) {
      return res.status(400).json({ message: 'This email is already in use.' });
    }
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Announcements ─────────────────────────────────────────────────────────────
// GET  /api/announcements    — list all announcements
// POST /api/announcements    — create (admin only)
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/announcements', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT a.*, CONCAT(u.first_name,' ',u.last_name) AS posted_by_name
       FROM announcements a
       LEFT JOIN users u ON a.posted_by = u.id
       ORDER BY a.created_at DESC LIMIT 20`
    );
    res.json(rows);
  } catch (err) {
    res.json([]); // table may not exist yet
  }
});

app.post('/api/announcements', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'manager') {
      return res.status(403).json({ message: 'Only admin or manager can post announcements' });
    }
    const { title, body, category } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'title and body are required' });
    const [r] = await db.execute(
      `INSERT INTO announcements (title, body, category, posted_by, created_at) VALUES (?, ?, ?, ?, NOW())`,
      [title, body, category || 'info', req.user.id]
    );
    res.status(201).json({ message: 'Announcement posted', id: r.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Leave Requests — enhanced to support leave_type_name + session_type ────────
// ══════════════════════════════════════════════════════════════════════════════
app.post('/api/leave', authenticateToken, async (req, res) => {
  try {
    const b = req.body;
    const leaveTypeName = b.leave_type_name || b.leave_type || 'Other';
    const startDate     = b.start_date || b.from_date;
    const endDate       = b.end_date   || b.to_date;
    const sessionType   = b.session_type || b.leave_session || 'full_day';
    const reason        = b.reason || b.description || '';
    const days          = b.days_requested || b.no_of_days ||
      (Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000) + 1);

    // Find or create leave_type_id from name
    let leaveTypeId = null;
    const [lt] = await db.execute('SELECT id FROM leave_types WHERE name = ? LIMIT 1', [leaveTypeName]);
    if (lt.length) {
      leaveTypeId = lt[0].id;
    } else {
      // Auto-create leave type if it doesn't exist
      const [newLt] = await db.execute(
        'INSERT INTO leave_types (name, days_allowed, description) VALUES (?, 10, ?)',
        [leaveTypeName, leaveTypeName + ' leave']
      );
      leaveTypeId = newLt.insertId;
    }

    const [r] = await db.execute(
      `INSERT INTO leave_requests
         (user_id, leave_type_id, start_date, end_date, days_requested, reason, session_type, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', NOW())`,
      [req.user.id, leaveTypeId, startDate, endDate, days, reason, sessionType]
    );

    res.status(201).json({
      id:              r.insertId,
      message:         'Leave request submitted successfully',
      leave_type_name: leaveTypeName,
      start_date:      startDate,
      end_date:        endDate,
      days_requested:  days,
      session_type:    sessionType,
      reason,
      status:          'pending',
    });
  } catch (err) {
    console.error('POST /api/leave error:', err.message);
    res.status(500).json({ message: 'Failed to submit leave: ' + err.message });
  }
});

app.get('/api/leave', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT lr.id, lr.start_date, lr.end_date, lr.days_requested, lr.reason,
              lr.status, lr.created_at, lr.session_type,
              lt.name AS leave_type_name,
              CONCAT(u.first_name,' ',u.last_name) AS employee_name,
              u.employee_id
       FROM leave_requests lr
       JOIN users u ON lr.user_id = u.id
       JOIN leave_types lt ON lr.leave_type_id = lt.id
       WHERE lr.user_id = ?
       ORDER BY lr.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});



// ══════════════════════════════════════════════════════════════════════════════
// ── Leave Balance ─────────────────────────────────────────────────────────────
// GET /api/leave/balance — get per-type leave balance for logged-in employee
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/leave/balance', authenticateToken, async (req, res) => {
  try {
    const year = req.query.year || new Date().getFullYear();

    // Ensure leave_balance rows exist for this user for the requested year
    const [ltypes] = await db.execute('SELECT id, days_allowed FROM leave_types');
    for (const lt of ltypes) {
      await db.execute(
        `INSERT IGNORE INTO leave_balance (user_id, leave_type_id, year, entitled_days) VALUES (?, ?, ?, ?)`,
        [req.user.id, lt.id, year, lt.days_allowed]
      );
    }

    // Re-sync used_days & pending_days from actual leave_requests
    await db.execute(
      `UPDATE leave_balance lb
       JOIN leave_types lt ON lb.leave_type_id = lt.id
       SET lb.used_days = (
         SELECT COALESCE(SUM(lr.days_requested), 0)
         FROM leave_requests lr
         WHERE lr.user_id = lb.user_id
           AND lr.leave_type_id = lb.leave_type_id
           AND lr.status = 'approved'
           AND YEAR(lr.start_date) = lb.year
       ),
       lb.pending_days = (
         SELECT COALESCE(SUM(lr.days_requested), 0)
         FROM leave_requests lr
         WHERE lr.user_id = lb.user_id
           AND lr.leave_type_id = lb.leave_type_id
           AND lr.status = 'pending'
           AND YEAR(lr.start_date) = lb.year
       )
       WHERE lb.user_id = ? AND lb.year = ?`,
      [req.user.id, year]
    );

    const [rows] = await db.execute(
      `SELECT lb.*, lt.name AS leave_type_name, lt.days_allowed,
              (lb.entitled_days - lb.used_days - lb.pending_days) AS balance_days
       FROM leave_balance lb
       JOIN leave_types lt ON lb.leave_type_id = lt.id
       WHERE lb.user_id = ? AND lb.year = ?
       ORDER BY lt.name`,
      [req.user.id, year]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/leave/balance error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Leave Approval (manager/admin) ────────────────────────────────────────────
// PUT /api/leave/:id/status — approve or reject a leave request
// ══════════════════════════════════════════════════════════════════════════════
app.put('/api/leave/:id/status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role === 'employee') {
      return res.status(403).json({ message: 'Only managers or admins can approve leave' });
    }
    const { status, comments } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'status must be approved or rejected' });
    }
    await db.execute(
      `UPDATE leave_requests SET status=?, approved_by=?, approved_at=NOW(), comments=? WHERE id=?`,
      [status, req.user.id, comments || null, req.params.id]
    );
    res.json({ message: `Leave request ${status}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Payslip — auto-generate current month's payslip ──────────────────────────
// POST /api/salary/payslip/generate — generate payslip for current month
// GET  /api/salary/history          — already exists above
// ══════════════════════════════════════════════════════════════════════════════
app.post('/api/salary/payslip/generate', authenticateToken, async (req, res) => {
  try {
    // Admin/manager can pass a target user_id; employees generate only their own
    const targetId = (req.user.role !== 'employee' && req.body.user_id) ? req.body.user_id : req.user.id;

    const [[u]] = await db.execute(
      'SELECT salary, basic_salary, hra, transport_allowance, medical_allowance, special_allowance, pf_deduction, tax_deduction, other_deductions FROM users WHERE id = ?',
      [targetId]
    );
    if (!u) return res.status(404).json({ message: 'User not found' });

    const gross     = parseFloat(u.salary)               || 0;
    const basic     = parseFloat(u.basic_salary)          || Math.round(gross * 0.40);
    const pf        = parseFloat(u.pf_deduction)          || Math.round(basic * 0.12);
    const tax       = parseFloat(u.tax_deduction)         || 0;
    const other     = parseFloat(u.other_deductions)      || 0;
    const totalDed  = pf + tax + other;
    const net       = gross - totalDed;

    const now    = req.body.month ? new Date(req.body.month + '-01') : new Date();
    const month  = now.getMonth() + 1;
    const year   = now.getFullYear();
    const credited = `${year}-${String(month).padStart(2,'0')}-28`;

    const [r] = await db.execute(
      `INSERT INTO payslip_history (user_id, month, year, gross_pay, deductions, net_pay, credited_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'processed')
       ON DUPLICATE KEY UPDATE gross_pay=VALUES(gross_pay), deductions=VALUES(deductions),
         net_pay=VALUES(net_pay), credited_date=VALUES(credited_date), status='processed'`,
      [targetId, month, year, gross, totalDed, net, credited]
    );
    res.status(201).json({ message: 'Payslip generated', month, year, gross_pay: gross, deductions: totalDed, net_pay: net });
  } catch (err) {
    console.error('POST /api/salary/payslip/generate error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── Benefit Request review (manager/admin) ────────────────────────────────────
// PUT /api/benefits/request/:id/status
app.put('/api/benefits/request/:id/status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role === 'employee') {
      return res.status(403).json({ message: 'Only managers or admins can review benefit requests' });
    }
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'status must be approved or rejected' });
    }
    await db.execute(
      `UPDATE benefit_requests SET status=?, reviewed_by=?, reviewed_at=NOW() WHERE id=?`,
      [status, req.user.id, req.params.id]
    );
    res.json({ message: `Benefit request ${status}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});



// ══════════════════════════════════════════════════════════════════════════════
// ── Tasks ─────────────────────────────────────────────────────────────────────
// GET    /api/tasks             — fetch all tasks for logged-in user
// POST   /api/tasks             — create a new task
// PATCH  /api/tasks/:id/status  — update task status
// DELETE /api/tasks/:id         — delete a task
// ══════════════════════════════════════════════════════════════════════════════

app.get('/api/tasks', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT id, title, description, due_date AS dueDate, priority, status, created_at
       FROM tasks WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/tasks error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.post('/api/tasks', authenticateToken, async (req, res) => {
  try {
    const { title, description, dueDate, priority, status } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ message: 'Task title is required.' });
    if (!dueDate)                return res.status(400).json({ message: 'Due date is required.' });

    const safePriority = ['low','medium','high'].includes(priority)       ? priority : 'medium';
    const safeStatus   = ['open','ongoing','closed'].includes(status)     ? status   : 'open';

    const [result] = await db.execute(
      `INSERT INTO tasks (user_id, title, description, due_date, priority, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, title.trim(), description?.trim() || null, dueDate, safePriority, safeStatus]
    );
    const [[task]] = await db.execute(
      `SELECT id, title, description, due_date AS dueDate, priority, status, created_at
       FROM tasks WHERE id = ?`,
      [result.insertId]
    );
    res.status(201).json(task);
  } catch (err) {
    console.error('POST /api/tasks error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.patch('/api/tasks/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['open','ongoing','closed'].includes(status))
      return res.status(400).json({ message: 'status must be open, ongoing, or closed' });

    const [result] = await db.execute(
      `UPDATE tasks SET status = ?, updated_at = NOW() WHERE id = ? AND user_id = ?`,
      [status, req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Status updated', status });
  } catch (err) {
    console.error('PATCH /api/tasks/:id/status error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.delete('/api/tasks/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await db.execute(
      `DELETE FROM tasks WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    console.error('DELETE /api/tasks/:id error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});



// ══════════════════════════════════════════════════════════════════════════════
// ── Notifications (derived from leave + reimbursement + task events) ──────────
// GET /api/notifications  — returns recent events for the logged-in user
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const notifs = [];

    // Recent leave requests
    const [leaves] = await db.execute(
      `SELECT lr.id, lr.status, lr.created_at, lt.name AS type_name, lr.start_date
       FROM leave_requests lr
       JOIN leave_types lt ON lr.leave_type_id = lt.id
       WHERE lr.user_id = ? ORDER BY lr.created_at DESC LIMIT 5`,
      [req.user.id]
    );
    for (const l of leaves) {
      const text = l.status === 'approved' ? `Your ${l.type_name} request was approved.`
                 : l.status === 'rejected' ? `Your ${l.type_name} request was rejected.`
                 : `${l.type_name} request submitted.`;
      notifs.push({ id: `l_${l.id}`, text, time: l.created_at, read: l.status !== 'pending', type: l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'warning' : 'info' });
    }

    // Recent reimbursements
    const [reims] = await db.execute(
      `SELECT id, status, amount, created_at FROM intern_reimbursements WHERE user_id = ? ORDER BY created_at DESC LIMIT 3`,
      [req.user.id]
    ).catch(() => [[]]);
    for (const r of reims) {
      if (r.status === 'approved')
        notifs.push({ id: `r_${r.id}`, text: `Reimbursement ₹${r.amount} approved.`, time: r.created_at, read: true, type: 'success' });
    }

    // Recent tasks
    const [tasks] = await db.execute(
      `SELECT id, title, created_at, due_date FROM tasks WHERE user_id = ? ORDER BY created_at DESC LIMIT 3`,
      [req.user.id]
    );
    for (const t of tasks) {
      notifs.push({ id: `t_${t.id}`, text: `Task assigned: "${t.title}"`, time: t.created_at, read: true, type: 'info' });
    }

    // Sort by time desc
    notifs.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    res.json(notifs.slice(0, 15));
  } catch (err) {
    console.error('GET /api/notifications error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});


// ══════════════════════════════════════════════════════════════════════════════
// ── Reporting Roles ───────────────────────────────────────────────────────────
// GET  /api/reporting-roles/employees  — all onboarded employees with manager name
// GET  /api/reporting-roles/managers   — users eligible as reporting managers
// PATCH /api/reporting-roles/:id       — update role + reporting_manager_id
// ══════════════════════════════════════════════════════════════════════════════

app.get('/api/reporting-roles/employees', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        e.id,
        e.employee_id,
        e.category,
        e.reporting_role,
        e.first_name,
        e.last_name,
        e.position,
        e.reporting_manager_id,
        d.name  AS department_name,
        CONCAT(m.first_name, ' ', m.last_name) AS reporting_manager_name
      FROM employee_onboarding e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN users m ON e.reporting_manager_id = m.id
      ORDER BY e.category, e.first_name
    `);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/reporting-roles/employees error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.get('/api/reporting-roles/managers', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT u.id, u.first_name, u.last_name, u.position, d.name AS department_name
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE u.status = 'active'
        AND u.role IN ('admin', 'manager', 'employee')
      ORDER BY u.first_name
    `);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/reporting-roles/managers error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.patch('/api/reporting-roles/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { reporting_manager_id, role, project } = req.body;

    // Update employee_onboarding
    await db.execute(
      `UPDATE employee_onboarding
       SET reporting_manager_id = ?,
           reporting_role = ?,
           updated_at = NOW()
       WHERE id = ?`,
      [reporting_manager_id || null, role || null, id]
    );

    // Also sync role/reporting_manager_id onto users table via user_id FK
    await db.execute(
      `UPDATE users u
       INNER JOIN employee_onboarding eo ON eo.user_id = u.id
       SET u.reporting_manager_id = ?,
           u.role = CASE
             WHEN ? = 'intern'   THEN 'intern'
             WHEN ? = 'trainee'  THEN 'employee'
             ELSE COALESCE(NULLIF(?, ''), u.role)
           END,
           u.updated_at = NOW()
       WHERE eo.id = ?`,
      [
        reporting_manager_id || null,
        role || '', role || '', role || '',
        id
      ]
    );

    const [[updated]] = await db.execute(`
      SELECT
        e.id, e.employee_id, e.category, e.reporting_role, e.first_name, e.last_name,
        e.position, e.reporting_manager_id,
        d.name AS department_name,
        CONCAT(m.first_name, ' ', m.last_name) AS reporting_manager_name
      FROM employee_onboarding e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN users m ON e.reporting_manager_id = m.id
      WHERE e.id = ?
    `, [id]);

    res.json({ message: 'Updated successfully', employee: updated });
  } catch (err) {
    console.error('PATCH /api/reporting-roles/:id error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── Start ──────────────────────────────────────────────────────────────────────
initDatabase().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});
// ══════════════════════════════════════════════════════════════════════════════
// GET /api/attendance/report?month=YYYY-MM
// Returns one record per calendar day combining daily_attendance,
// leave_requests, holidays and weekend detection.
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/attendance/report', authenticateToken, async (req, res) => {
  try {
    const monthParam = req.query.month || new Date().toISOString().slice(0, 7);
    const [year, mon] = monthParam.split('-').map(Number);
    const daysInMonth = new Date(year, mon, 0).getDate();

    const allDates = [];
    for (let d = 1; d <= daysInMonth; d++) {
      allDates.push(`${year}-${String(mon).padStart(2,'0')}-${String(d).padStart(2,'0')}`);
    }

    // ── Helper: normalise a TIME / DATETIME / string to "HH:MM:SS" ──────────
    const toTimeStr = (t) => {
      if (!t) return null;
      if (typeof t === 'string') {
        // already "HH:MM:SS" or "HH:MM:SS.000000" or full ISO string
        return t.includes('T') ? t.split('T')[1].substring(0, 8) : t.substring(0, 8);
      }
      if (t instanceof Date) return t.toISOString().split('T')[1].substring(0, 8);
      // mysql2 returns TIME columns as a number (seconds) or as a Duration-like object
      if (typeof t === 'number') {
        const h = Math.floor(t / 3600);
        const m = Math.floor((t % 3600) / 60);
        const s = t % 60;
        return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      }
      return String(t).substring(0, 8);
    };

    // 1. Attendance rows — aggregate multiple sessions per day
    //    Use TIME_FORMAT so MySQL sends us a plain "HH:MM:SS" string regardless of column type
    const [attRows] = await db.execute(
      `SELECT
         DATE_FORMAT(date, '%Y-%m-%d')              AS date_str,
         TIME_FORMAT(MIN(check_in),  '%H:%i:%s')    AS check_in,
         TIME_FORMAT(MAX(check_out), '%H:%i:%s')    AS check_out,
         MAX(CASE WHEN status='present' THEN 1 ELSE 0 END) AS has_checkin,
         MIN(check_in_address)                      AS check_in_address
       FROM daily_attendance
       WHERE user_id = ? AND DATE_FORMAT(date,'%Y-%m') = ?
       GROUP BY DATE_FORMAT(date, '%Y-%m-%d')
       ORDER BY date_str ASC`,
      [req.user.id, monthParam]
    );

    const attMap = {};
    for (const r of attRows) {
      attMap[r.date_str] = r;   // date_str is always a clean YYYY-MM-DD string
    }

    // 2. Approved leave ranges
    const [leaveRows] = await db.execute(
      `SELECT lr.start_date, lr.end_date, lt.name AS leave_type
       FROM leave_requests lr
       JOIN leave_types lt ON lr.leave_type_id = lt.id
       WHERE lr.user_id = ? AND lr.status = 'approved'
         AND lr.start_date <= ? AND lr.end_date >= ?`,
      [req.user.id,
       `${year}-${String(mon).padStart(2,'0')}-${String(daysInMonth).padStart(2,'0')}`,
       `${year}-${String(mon).padStart(2,'0')}-01`]
    );
    const leaveMap = {};
    for (const lr of leaveRows) {
      // Normalise dates — mysql2 may return Date objects
      const startStr = lr.start_date instanceof Date
        ? lr.start_date.toISOString().split('T')[0]
        : String(lr.start_date).split('T')[0];
      const endStr = lr.end_date instanceof Date
        ? lr.end_date.toISOString().split('T')[0]
        : String(lr.end_date).split('T')[0];
      const start = new Date(startStr + 'T00:00:00');
      const end   = new Date(endStr   + 'T00:00:00');
      for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
        leaveMap[dt.toISOString().split('T')[0]] = lr.leave_type;
      }
    }

    // 3. Holidays
    const [holRows] = await db.execute(
      `SELECT DATE_FORMAT(date,'%Y-%m-%d') AS date_str, name FROM holidays
       WHERE DATE_FORMAT(date,'%Y-%m') = ?`,
      [monthParam]
    );
    const holMap = {};
    for (const h of holRows) holMap[h.date_str] = h.name;

    const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

    // Format "HH:MM:SS" → "12:14 PM"
    const formatTime = (t) => {
      const str = toTimeStr(t);
      if (!str) return null;
      const [hh, mm] = str.split(':').map(Number);
      const ampm = hh >= 12 ? 'PM' : 'AM';
      return `${String(hh % 12 || 12).padStart(2,'0')}:${String(mm).padStart(2,'0')} ${ampm}`;
    };

    // Compute duration between two "HH:MM:SS" strings
    const computeHours = (ci, co) => {
      const cs = toTimeStr(ci); const cs2 = toTimeStr(co);
      if (!cs || !cs2) return null;
      const toMins = (s) => { const [h,m] = s.split(':').map(Number); return h * 60 + m; };
      const diff = toMins(cs2) - toMins(cs);
      return diff > 0 ? `${Math.floor(diff / 60)}h ${diff % 60}m` : null;
    };

    // Today in IST (UTC+5:30)
    const todayStr = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().split('T')[0];

    const records = allDates.map(dateStr => {
      const jsDate  = new Date(dateStr + 'T00:00:00');
      const weekday = jsDate.getDay();
      const dayName = DAY_NAMES[weekday];

      // Weekend — Sat(6) or Sun(0)
      if (weekday === 0 || weekday === 6)
        return { date: dateStr, day: dayName, status: 'weekend', checkIn: null, checkOut: null, hours: null, note: '', address: null };

      // Holiday
      if (holMap[dateStr])
        return { date: dateStr, day: dayName, status: 'holiday', checkIn: null, checkOut: null, hours: null, note: holMap[dateStr], address: null };

      // Attendance record exists
      if (attMap[dateStr]) {
        const a       = attMap[dateStr];
        const ciStr   = toTimeStr(a.check_in);
        const [ciH, ciM] = ciStr ? ciStr.split(':').map(Number) : [null, null];

        // Late = check-in after 09:15
        const isLate  = ciH != null && (ciH * 60 + ciM) > (9 * 60 + 15);
        const hasOut  = !!a.check_out;

        let note = '';
        if (isLate)   note = 'Late arrival';
        else if (!hasOut) note = 'No check-out recorded';

        return {
          date:     dateStr,
          day:      dayName,
          status:   isLate ? 'late' : 'present',
          checkIn:  formatTime(a.check_in),
          checkOut: formatTime(a.check_out),
          hours:    computeHours(a.check_in, a.check_out),
          note,
          address:  a.check_in_address || null,
        };
      }

      // Approved leave
      if (leaveMap[dateStr])
        return { date: dateStr, day: dayName, status: 'leave', checkIn: null, checkOut: null, hours: null, note: leaveMap[dateStr], address: null };

      // Future date (strictly after today)
      if (dateStr > todayStr)
        return { date: dateStr, day: dayName, status: 'future', checkIn: null, checkOut: null, hours: null, note: '', address: null };

      // Past workday with no record → absent
      return { date: dateStr, day: dayName, status: 'absent', checkIn: null, checkOut: null, hours: null, note: '', address: null };
    });

    const workdays = records.filter(r => !['weekend','holiday','future'].includes(r.status));
    const summary = {
      present:  records.filter(r => r.status === 'present').length,
      late:     records.filter(r => r.status === 'late').length,
      absent:   records.filter(r => r.status === 'absent').length,
      leave:    records.filter(r => r.status === 'leave').length,
      holiday:  records.filter(r => r.status === 'holiday').length,
      weekend:  records.filter(r => r.status === 'weekend').length,
      workdays: workdays.length,
    };
    summary.attendanceRate = summary.workdays > 0
      ? Math.round(((summary.present + summary.late) / summary.workdays) * 100) : 0;

    res.json({ records, summary });
  } catch (err) {
    console.error('GET /api/attendance/report error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});
// ══════════════════════════════════════════════════════════════════════════════
// ── Reimbursements ────────────────────────────────────────────────────────────
//  GET    /api/reimbursements          – own claims (intern) | all (admin/mgr)
//  POST   /api/reimbursements          – submit new claim
//  PATCH  /api/reimbursements/:id      – approve / reject (admin/manager only)
//  DELETE /api/reimbursements/:id      – delete own pending claim
// ══════════════════════════════════════════════════════════════════════════════

app.get('/api/reimbursements', authenticateToken, async (req, res) => {
  try {
    const isAdmin = ['admin', 'manager'].includes(req.user.role);
    // Return normalised field names that match the LoanAndReimbursement frontend:
    //   category           → reimbursement_type
    //   receipt_name       → bill_number  (best available bill reference)
    //   expense_date / created_at kept as-is
    const selectClause = `
      r.id,
      r.user_id,
      r.category                               AS reimbursement_type,
      r.amount,
      COALESCE(r.receipt_name, '')             AS bill_number,
      r.description,
      r.status,
      r.expense_date,
      r.created_at,
      r.reviewed_by,
      r.reviewed_at,
      r.review_note,
      CONCAT(u.first_name,' ',u.last_name)     AS employee_name,
      u.employee_id
    `;
    const query = isAdmin
      ? `SELECT ${selectClause} FROM intern_reimbursements r JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC`
      : `SELECT ${selectClause} FROM intern_reimbursements r JOIN users u ON r.user_id = u.id WHERE r.user_id = ? ORDER BY r.created_at DESC`;
    const params = isAdmin ? [] : [req.user.id];
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/reimbursements error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.post('/api/reimbursements', authenticateToken, upload.single('receipt'), async (req, res) => {
  try {
    // Accept both old field names (category, expense_date) and new frontend field names
    // (reimbursement_type, bill_number) so both the intern portal and LoanAndReimbursement work.
    const category     = req.body.reimbursement_type || req.body.category;
    const amount       = req.body.amount;
    const expense_date = req.body.expense_date || new Date().toISOString().split('T')[0];
    const description  = req.body.description;
    const bill_number  = req.body.bill_number || null;

    if (!category) return res.status(400).json({ message: 'Reimbursement type / category is required.' });
    if (!amount)   return res.status(400).json({ message: 'Amount is required.' });

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0)
      return res.status(400).json({ message: 'Amount must be a positive number.' });

    // Use bill_number as receipt_name so it comes back correctly in GET
    const receiptName = bill_number || (req.file ? req.file.originalname : (req.body.receipt_name || null));
    const receiptPath = req.file ? req.file.filename : null;

    const [result] = await db.execute(
      `INSERT INTO intern_reimbursements
         (user_id, category, amount, expense_date, description, receipt_name, receipt_path, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', NOW())`,
      [req.user.id, category.trim(), parsedAmount, expense_date, description?.trim() || null, receiptName, receiptPath]
    );

    const [[row]] = await db.execute(
      `SELECT r.id, r.user_id, r.category AS reimbursement_type, r.amount,
              COALESCE(r.receipt_name,'') AS bill_number, r.description,
              r.status, r.expense_date, r.created_at,
              CONCAT(u.first_name,' ',u.last_name) AS employee_name
       FROM intern_reimbursements r JOIN users u ON r.user_id = u.id WHERE r.id = ?`,
      [result.insertId]
    );
    res.status(201).json({ message: 'Reimbursement claim submitted.', reimbursement: row });
  } catch (err) {
    console.error('POST /api/reimbursements error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.patch('/api/reimbursements/:id', authenticateToken, async (req, res) => {
  try {
    if (!['admin', 'manager'].includes(req.user.role))
      return res.status(403).json({ message: 'Only admin or manager can review claims.' });
    const { status, review_note } = req.body;
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ message: 'status must be approved or rejected.' });
    const [result] = await db.execute(
      `UPDATE intern_reimbursements
         SET status=?, reviewed_by=?, reviewed_at=NOW(), review_note=?, updated_at=NOW()
       WHERE id=?`,
      [status, req.user.id, review_note?.trim() || null, req.params.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Claim not found.' });
    res.json({ message: `Claim ${status}.`, id: parseInt(req.params.id), status });
  } catch (err) {
    console.error('PATCH /api/reimbursements/:id error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.delete('/api/reimbursements/:id', authenticateToken, async (req, res) => {
  try {
    const [result] = await db.execute(
      `DELETE FROM intern_reimbursements WHERE id=? AND user_id=? AND status='pending'`,
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Claim not found or already reviewed.' });
    res.json({ message: 'Claim deleted.' });
  } catch (err) {
    console.error('DELETE /api/reimbursements/:id error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});
// ══════════════════════════════════════════════════════════════════════════════
// ── Travel Requests ───────────────────────────────────────────────────────────
// GET  /api/travel-requests   — list own travel requests
// POST /api/travel-requests   — submit new request
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/travel-requests', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM travel_requests WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/travel-requests error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.post('/api/travel-requests', authenticateToken, async (req, res) => {
  try {
    const { purpose, destination, travel_date, return_date, mode, estimated_cost, advance_needed } = req.body;
    if (!purpose || !destination || !travel_date || !return_date)
      return res.status(400).json({ message: 'purpose, destination, travel_date and return_date are required' });
    const [r] = await db.execute(
      `INSERT INTO travel_requests (user_id, purpose, destination, travel_date, return_date, mode, estimated_cost, advance_needed, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())`,
      [req.user.id, purpose, destination, travel_date, return_date, mode || 'Flight', parseFloat(estimated_cost) || 0, parseFloat(advance_needed) || 0]
    );
    const [[row]] = await db.execute('SELECT * FROM travel_requests WHERE id = ?', [r.insertId]);
    res.status(201).json({ message: 'Travel request submitted', travel_request: row });
  } catch (err) {
    console.error('POST /api/travel-requests error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Loan Requests ─────────────────────────────────────────────────────────────
// GET  /api/loan-requests     — list own loan requests
// POST /api/loan-requests     — submit new loan request
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/loan-requests', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM loan_requests WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/loan-requests error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.post('/api/loan-requests', authenticateToken, async (req, res) => {
  try {
    const { loan_type, amount, tenure_months, purpose } = req.body;
    if (!loan_type || !amount)
      return res.status(400).json({ message: 'loan_type and amount are required' });
    const [r] = await db.execute(
      `INSERT INTO loan_requests (user_id, loan_type, amount, tenure_months, purpose, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'pending', NOW())`,
      [req.user.id, loan_type, parseFloat(amount), parseInt(tenure_months) || 12, purpose || '']
    );
    const [[row]] = await db.execute('SELECT * FROM loan_requests WHERE id = ?', [r.insertId]);
    res.status(201).json({ message: 'Loan request submitted', loan_request: row });
  } catch (err) {
    console.error('POST /api/loan-requests error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Org Chart ─────────────────────────────────────────────────────────────────
// GET /api/org-chart — returns all users + departments for org chart rendering
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/org-chart', authenticateToken, async (req, res) => {
  try {
    const [members] = await db.execute(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.position,
              u.phone, u.reporting_manager_id, u.department_id,
              d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.status = 'active'
       ORDER BY u.role, u.first_name`
    );
    const [departments] = await db.execute(
      `SELECT d.*, COUNT(u.id) AS member_count
       FROM departments d
       LEFT JOIN users u ON u.department_id = d.id AND u.status = 'active'
       GROUP BY d.id`
    );
    res.json({ members, departments, myId: req.user.id });
  } catch (err) {
    console.error('GET /api/org-chart error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Feedback Questions & Responses ───────────────────────────────────────────
// GET  /api/feedback/questions            — list active questions
// POST /api/feedback/submit               — submit survey answers
// GET  /api/feedback/experience-rating    — get user's experience rating
// POST /api/feedback/experience-rating    — save experience rating
// GET  /api/feedback/past-responses       — list past submitted surveys
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/feedback/questions', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT id, question, type, choices FROM feedback_questions WHERE is_active = 1 ORDER BY id ASC`
    );
    // Parse JSON choices
    const questions = rows.map(q => ({
      ...q,
      choices: q.choices ? (typeof q.choices === 'string' ? JSON.parse(q.choices) : q.choices) : undefined,
    }));
    res.json(questions);
  } catch (err) {
    res.json([]);
  }
});

app.post('/api/feedback/submit', authenticateToken, async (req, res) => {
  try {
    const { answers } = req.body; // { [question_id]: answer }
    if (!answers || typeof answers !== 'object')
      return res.status(400).json({ message: 'answers object is required' });
    for (const [qid, answer] of Object.entries(answers)) {
      await db.execute(
        `INSERT INTO feedback_responses (user_id, question_id, answer, created_at)
         VALUES (?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE answer = VALUES(answer), created_at = NOW()`,
        [req.user.id, parseInt(qid), String(answer)]
      );
    }
    res.json({ message: 'Feedback submitted successfully' });
  } catch (err) {
    console.error('POST /api/feedback/submit error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.get('/api/feedback/experience-rating', authenticateToken, async (req, res) => {
  try {
    const [[row]] = await db.execute(
      `SELECT experience_rating AS rating FROM feedback_responses
       WHERE user_id = ? AND experience_rating IS NOT NULL
       ORDER BY created_at DESC LIMIT 1`,
      [req.user.id]
    );
    res.json({ rating: row?.rating || 0 });
  } catch (err) {
    res.json({ rating: 0 });
  }
});

app.post('/api/feedback/experience-rating', authenticateToken, async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: 'rating must be 1-5' });
    await db.execute(
      `INSERT INTO feedback_responses (user_id, question_id, experience_rating, created_at)
       VALUES (?, 0, ?, NOW())`,
      [req.user.id, parseInt(rating)]
    );
    res.json({ message: 'Experience rating saved', rating });
  } catch (err) {
    console.error('POST /api/feedback/experience-rating error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

app.get('/api/feedback/past-responses', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT fr.id, fr.answer, fr.created_at, fq.question, fq.type
       FROM feedback_responses fr
       JOIN feedback_questions fq ON fr.question_id = fq.id
       WHERE fr.user_id = ? AND fr.experience_rating IS NULL
       ORDER BY fr.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.json([]);
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Notices ───────────────────────────────────────────────────────────────────
// GET  /api/notices           — list active notices
// POST /api/notices           — post notice (admin/manager only)
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/notices', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT n.*, CONCAT(u.first_name,' ',u.last_name) AS posted_by_name
       FROM notices n
       LEFT JOIN users u ON n.posted_by = u.id
       ORDER BY n.is_urgent DESC, n.created_at DESC
       LIMIT 20`
    );
    res.json(rows);
  } catch (err) {
    res.json([]);
  }
});

app.post('/api/notices', authenticateToken, async (req, res) => {
  try {
    if (!['admin', 'manager'].includes(req.user.role))
      return res.status(403).json({ message: 'Only admin or manager can post notices' });
    const { title, body, is_urgent } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'title and body are required' });
    const [r] = await db.execute(
      `INSERT INTO notices (title, body, is_urgent, posted_by, created_at) VALUES (?, ?, ?, ?, NOW())`,
      [title, body, is_urgent ? 1 : 0, req.user.id]
    );
    res.status(201).json({ message: 'Notice posted', id: r.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// ── Policy Documents ──────────────────────────────────────────────────────────
// GET  /api/policy-documents  — list all policy documents
// POST /api/policy-documents  — add document (admin only)
// ══════════════════════════════════════════════════════════════════════════════
app.get('/api/policy-documents', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM policy_documents ORDER BY category, title`
    );
    res.json(rows);
  } catch (err) {
    res.json([]);
  }
});

app.post('/api/policy-documents', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin')
      return res.status(403).json({ message: 'Only admin can add policy documents' });
    const { title, category, file_url, file_size, updated_on } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required' });
    const [r] = await db.execute(
      `INSERT INTO policy_documents (title, category, file_url, file_size, updated_on, created_at) VALUES (?, ?, ?, ?, ?, NOW())`,
      [title, category || 'Policy', file_url || null, file_size || null, updated_on || null]
    );
    res.status(201).json({ message: 'Document added', id: r.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});
