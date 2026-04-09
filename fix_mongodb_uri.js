// Helper script to fix MongoDB URI special characters
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔧 MongoDB URI Encoder for Special Characters');
console.log('==============================================\n');

rl.question('Enter your MongoDB password: ', (password) => {
  // URL encode special characters
  const encoded = encodeURIComponent(password);
  
  console.log('\n✅ Encoded password:', encoded);
  console.log('\n📋 Your connection string should look like:');
  console.log(`mongodb+srv://username:${encoded}@cluster.mongodb.net/forex_bot?retryWrites=true&w=majority`);
  
  console.log('\n💡 Common special character encodings:');
  console.log('  @ = %40');
  console.log('  # = %23');
  console.log('  / = %2F');
  console.log('  + = %2B');
  console.log('  % = %25');
  console.log('  & = %26');
  console.log('  = = %3D');
  console.log('  ? = %3F');
  
  rl.close();
});
