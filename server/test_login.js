// Test login API endpoint
const axios = require('axios');

async function testLogin() {
  try {
    console.log('Testing login with admin@itcs.com...');
    
    const response = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@itcs.com',
      password: 'password123'
    });
    
    console.log('✅ Login successful!');
    console.log('Token:', response.data.token.substring(0, 50) + '...');
    console.log('User:', JSON.stringify(response.data.user, null, 2));
  } catch (error) {
    console.error('❌ Login failed!');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testLogin();
