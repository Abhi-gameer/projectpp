const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

async function updateInternPasswords() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'pass123',
    database: process.env.DB_NAME || 'hrms_db',
    port: process.env.DB_PORT || 3306
  });

  try {
    // Update intern passwords to use the same hash as other users
    const hashedPassword = '$2a$10$0uUzC.tHauJ126jSSYVVN.jNsNp5PChpHnbzkv.w2rRjJnyIu0HpG';
    
    await connection.execute(
      'UPDATE users SET password = ? WHERE role = ?',
      [hashedPassword, 'intern']
    );

    console.log('Intern passwords updated successfully!');
  } catch (error) {
    console.error('Error updating intern passwords:', error);
  } finally {
    await connection.end();
  }
}

updateInternPasswords();