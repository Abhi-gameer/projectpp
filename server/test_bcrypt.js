// Test bcrypt comparison
const bcrypt = require('bcryptjs');

async function testBcrypt() {
  const hashedPassword = '$2a$10$YIT51XwWgwta8xUwLVAR/.99i67gLpG09nm9u2z5Faisuq44eDhL2';
  const testPassword = 'password123';
  
  console.log('Testing bcrypt comparison...');
  console.log('Hashed password:', hashedPassword);
  console.log('Test password:', testPassword);
  
  const match = await bcrypt.compare(testPassword, hashedPassword);
  console.log('Do they match?', match);
  
  // Also test hashing a new password
  console.log('\nCreating a fresh hash for testing...');
  const freshHash = await bcrypt.hash('password123', 10);
  console.log('Fresh hash:', freshHash);
  
  const freshMatch = await bcrypt.compare('password123', freshHash);
  console.log('Fresh hash matches?', freshMatch);
}

testBcrypt();
