# HRMS Login Troubleshooting Guide

## Current Status
✅ Backend Server: Running on port 3001
✅ Frontend Server: Running on port 5174
✅ Database: Connected with all users
✅ Passwords: Reset to `admin123` for all test accounts

## Test Credentials
- Email: `admin@itcs.com`
- Password: `admin123`

## Steps to Debug Login Issue

### 1. Open Browser Console (F12)
Go to the Network tab and Console tab

### 2. Try to Login
Enter the credentials above and click "Sign In"

### 3. Check Console Logs
You should see these logs in order:
1. 📝 Login form submitted
2. 🔐 Attempting login with: admin@itcs.com
3. ✅ API Response received
4. Token: Received
5. User data: { ... }
6. Formatted user: { ... }
7. ✅ Data stored in localStorage
8. ✅ Context state updated
9. Current auth state: { isAuthenticated: true, user: {...} }
10. ✅ Login successful, userData: { ... }
11. 🧭 Navigating to dashboard...
12. Redirecting to dashboard

### 4. Check ProtectedRoute Logs
After navigation, you should see:
- 🛡️ ProtectedRoute Check: { isAuthenticated: true, ... }
- ✅ Access granted

### 5. Verify LocalStorage
In browser DevTools → Application → Local Storage → http://localhost:5174
Check if these exist:
- `hrms_token`: Should contain a long JWT token string
- `hrms_user`: Should contain JSON with user data

## Common Issues & Solutions

### Issue 1: Not seeing ANY console logs
**Solution:** Make sure Console tab is open in DevTools and refresh the page

### Issue 2: Seeing "❌ Login error" 
**Solution:** 
- Check Network tab for the POST request to `/api/auth/login`
- Verify backend is running on port 3001
- Check if password is correct (`admin123`)

### Issue 3: Login succeeds but redirects back to login
**Solution:**
- Check if `hrms_token` and `hrms_user` are in localStorage
- Look for ProtectedRoute logs showing `isAuthenticated: false`
- This means context isn't reading from localStorage properly

### Issue 4: ProtectedRoute shows isAuthenticated: false even after login
**Solution:**
- The AuthContext loading state might not be completing
- Check for: "🔄 Checking for existing session..." log
- Then: "✅ Session found, restoring for user: ..." or "ℹ️ No existing session found"

## Quick Fix Commands

If database password needs reset again:
```bash
cd "c:\Users\Chithrashree J\Videos\hrmsai\project\server"
node reset_passwords.js
```

Restart servers:
```bash
# Terminal 1 - Backend
cd "c:\Users\Chithrashree J\Videos\hrmsai\project\server"
node index.js

# Terminal 2 - Frontend  
cd "c:\Users\Chithrashree J\Videos\hrmsai\project"
npx vite
```

## What to Share if Still Not Working
1. Screenshot of Console tab (F12) showing all logs
2. Screenshot of Network tab showing the login request/response
3. Screenshot of Application → Local Storage showing hrms_token and hrms_user
4. Tell me exactly what error message you see
