// Reset passwords in database
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../.env' });

async function resetPasswords() {
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hrms_db',
    port: process.env.DB_PORT || 3306,
  };

  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');
    
    // Hash the new password
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    console.log('New hashed password:', hashedPassword);
    
    // Update all users with the new password
    const users = [
      { email: 'admin@itcs.com', id: 1 },
      { email: 'employee@itcs.com', id: 2 },
      { email: 'manager@itcs.com', id: 3 },
      { email: 'intern1@itcs.com', id: 4 },
      { email: 'intern2@itcs.com', id: 5 }
    ];
    
    for (const user of users) {
      await connection.execute(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, user.id]
      );
      console.log(`✅ Updated password for ${user.email}`);
    }
    
    console.log('\n✅ All passwords have been reset to: admin123');
    console.log('\nYou can now login with:');
    console.log('- Admin: admin@itcs.com / admin123');
    console.log('- Employee: employee@itcs.com / admin123');
    console.log('- Manager: manager@itcs.com / admin123');
    console.log('- Intern: intern1@itcs.com / admin123');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

resetPasswords();
