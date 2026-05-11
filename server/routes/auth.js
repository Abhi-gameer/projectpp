const express = require('express');
const router = express.Router();
const db = require('../config/db');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

// POST /api/auth/login
// Authenticates against hrms_db.users table using email and password columns
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    // Query hrms_db users table joined with departments for department_name
    const [rows] = await db.promise().query(
      `SELECT 
         u.id,
         u.employee_id,
         u.email,
         u.first_name,
         u.last_name,
         u.role,
         u.status,
         d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.email = ? AND u.password = ? AND u.status = 'active'
       LIMIT 1`,
      [email, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = rows[0];

    // Sign JWT token with user id, email and role
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Return shape matches what AuthContext.tsx expects:
    // response.data.token and response.data.user
    return res.json({
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,                       // 'admin' | 'employee' | 'manager' | 'intern'
          department_name: user.department_name,
          employee_id: user.employee_id,
        },
      },
    });

  } catch (err) {
    console.error('❌ Login error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;