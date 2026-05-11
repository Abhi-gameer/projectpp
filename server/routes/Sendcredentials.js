// server/routes/sendCredentials.js
// Add this route to your Express server (server.js / index.js)
// Run: npm install nodemailer

const express  = require('express');
const nodemailer = require('nodemailer');
const router   = express.Router();

// ── Configure your SMTP transporter ──────────────────────────────────────────
// Update these values in your .env file:
//   EMAIL_HOST=smtp.gmail.com
//   EMAIL_PORT=587
//   EMAIL_USER=yourcompany@gmail.com
//   EMAIL_PASS=your_app_password        (Gmail: use App Password, not account password)
//   EMAIL_FROM="HRMS System <yourcompany@gmail.com>"

const transporter = nodemailer.createTransport({
  host:   process.env.EMAIL_HOST   || 'smtp.gmail.com',
  port:   Number(process.env.EMAIL_PORT) || 587,
  secure: false,                          // true for port 465
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ── POST /api/send-credentials ────────────────────────────────────────────────
router.post('/send-credentials', async (req, res) => {
  const { to, name, username, password, emp_id, dept, joinDate } = req.body;

  if (!to || !username || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <style>
        body        { font-family: 'Segoe UI', Arial, sans-serif; background: #f5ede8; margin: 0; padding: 20px; }
        .container  { max-width: 520px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(160,80,40,.12); }
        .header     { background: linear-gradient(135deg,#f97316,#fb923c); padding: 32px 28px; text-align: center; }
        .header h1  { color: #fff; margin: 0; font-size: 22px; letter-spacing: -0.3px; }
        .header p   { color: rgba(255,255,255,.85); margin: 6px 0 0; font-size: 14px; }
        .body       { padding: 28px; }
        .greeting   { font-size: 16px; color: #2d1a10; margin-bottom: 16px; }
        .cred-box   { background: #fdf6f0; border: 1px solid rgba(249,115,22,.2); border-radius: 12px; padding: 20px; margin: 20px 0; }
        .cred-row   { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
        .cred-row:last-child { margin-bottom: 0; }
        .cred-label { font-size: 12px; font-weight: 700; color: #b08878; text-transform: uppercase; letter-spacing: .06em; }
        .cred-value { font-family: 'Courier New', monospace; font-size: 18px; font-weight: 800; color: #f97316; letter-spacing: .06em; }
        .pwd-value  { color: #8b5cf6; }
        .divider    { border: none; border-top: 1px solid rgba(180,120,80,.15); margin: 20px 0; }
        .info-row   { font-size: 13px; color: #7c5a4a; margin-bottom: 8px; }
        .info-label { font-weight: 700; color: #5a3a2a; }
        .warning    { background: #fff7ed; border: 1px solid rgba(249,115,22,.25); border-radius: 10px; padding: 14px; margin-top: 20px; font-size: 13px; color: #c2410c; font-weight: 600; }
        .footer     { background: #fdf6f0; padding: 18px 28px; text-align: center; font-size: 12px; color: #b08878; border-top: 1px solid rgba(180,120,80,.1); }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to the Team!</h1>
          <p>Your HRMS account has been created</p>
        </div>

        <div class="body">
          <p class="greeting">Hi <strong>${name}</strong>,</p>
          <p style="font-size:14px;color:#5a3a2a;line-height:1.7;">
            Your employee registration is complete. Below are your login credentials for the HRMS portal.
            Please keep them safe and do not share them with anyone.
          </p>

          <div class="cred-box">
            <div class="cred-row">
              <div>
                <div class="cred-label">Username (Employee ID)</div>
                <div class="cred-value">${username}</div>
              </div>
            </div>
            <hr class="divider" />
            <div class="cred-row">
              <div>
                <div class="cred-label">Password</div>
                <div class="cred-value pwd-value">${password}</div>
              </div>
            </div>
          </div>

          <hr class="divider" />

          <p style="font-size:13px;font-weight:700;color:#5a3a2a;margin-bottom:10px;">Your Details</p>
          <div class="info-row"><span class="info-label">Employee ID:&nbsp;</span>${emp_id}</div>
          <div class="info-row"><span class="info-label">Department:&nbsp;</span>${dept || 'Not specified'}</div>
          <div class="info-row"><span class="info-label">Joining Date:&nbsp;</span>${joinDate || 'Not specified'}</div>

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
    await transporter.sendMail({
      from:    process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject: `Welcome ${name} — Your HRMS Login Credentials (${username})`,
      html,
    });
    res.json({ success: true, message: `Credentials sent to ${to}` });
  } catch (err) {
    console.error('Email send error:', err);
    res.status(500).json({ error: 'Failed to send email', details: err.message });
  }
});

module.exports = router;

// ─────────────────────────────────────────────────────────────────────────────
// HOW TO WIRE THIS IN YOUR server.js / index.js:
//
//   const credRoutes = require('./routes/sendCredentials');
//   app.use('/api', credRoutes);
//
// REQUIRED .env variables:
//   EMAIL_HOST=smtp.gmail.com
//   EMAIL_PORT=587
//   EMAIL_USER=yourhrms@gmail.com
//   EMAIL_PASS=xxxx xxxx xxxx xxxx   ← Gmail App Password (not your login password)
//   EMAIL_FROM=HRMS System <yourhrms@gmail.com>
//
// To create a Gmail App Password:
//   1. Go to myaccount.google.com → Security → 2-Step Verification → App passwords
//   2. Create one for "Mail" + "Windows Computer" (or Other)
//   3. Copy the 16-char code into EMAIL_PASS
// ─────────────────────────────────────────────────────────────────────────────