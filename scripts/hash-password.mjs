import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const argPassword = process.argv[2];

async function main() {
  let password = argPassword;
  if (!password) {
    const rl = readline.createInterface({ input, output });
    password = await rl.question('Enter password to hash for ADMIN_PASSWORD_HASH: ');
    rl.close();
  }

  if (!password || !password.trim()) {
    console.error('Error: password cannot be empty.');
    process.exit(1);
  }

  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  console.log(`\nAdd this to your .env or Vercel Environment Variables:\n`);
  console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString('hex')}:${hash.toString('hex')}`);
}

main();
