import crypto from 'crypto';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const BASE_URL = 'http://localhost:5000/api/v1';

async function runAuthTests() {
  console.log('\n======================================================');
  console.log('   ENRICH BEAUTY PARLOUR & COSMETIC CLINIC AUTH TEST SUITE');
  console.log('======================================================\n');

  await mongoose.connect(process.env.MONGODB_URI);
  const { User } = await import('../models/User.js');

  const testEmail = `authtest_${Date.now()}@example.com`;
  const testPhone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
  const testPassword = 'Password123!';
  const newPassword = 'NewPassword456!';

  console.log(`[SETUP] Test User Email: ${testEmail}, Phone: ${testPhone}`);

  try {
    // ----------------------------------------------------
    // TEST 1: DIRECT REGISTRATION (Active & Authenticated)
    // ----------------------------------------------------
    console.log('\n--- TEST 1: User Registration ---');
    const signupRes = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alexandria Miller',
        email: testEmail,
        phone: testPhone,
        password: testPassword,
        confirmPassword: testPassword
      })
    });

    const signupData = await signupRes.json();
    console.log('Signup HTTP Status:', signupRes.status);
    if (signupRes.status !== 201 || !signupData.data?.token) {
      throw new Error(`Signup failed: ${JSON.stringify(signupData)}`);
    }

    const createdUser = await User.findOne({ email: testEmail });
    if (createdUser.status !== 'active' || !createdUser.isEmailVerified) {
      throw new Error('User status is not active immediately after direct signup');
    }

    // ----------------------------------------------------
    // TEST 2: LOGIN WITH PASSWORD
    // ----------------------------------------------------
    console.log('\n--- TEST 2: Login with Password ---');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword })
    });
    const loginData = await loginRes.json();
    if (loginRes.status !== 200 || !loginData.data?.token) {
      throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
    }

    // ----------------------------------------------------
    // TEST 3: FORGOT PASSWORD ENUMERATION PROTECTION
    // ----------------------------------------------------
    console.log('\n--- TEST 3: Forgot Password Enumeration Protection ---');
    const unknownForgotRes = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'doesnotexist999@example.com' })
    });
    const unknownForgotData = await unknownForgotRes.json();

    const knownForgotRes = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail })
    });
    const knownForgotData = await knownForgotRes.json();

    if (unknownForgotData.message !== knownForgotData.message) {
      throw new Error('Forgot password messages differ - potential account enumeration leak!');
    }

    // ----------------------------------------------------
    // TEST 4: TOKENIZED PASSWORD RESET LINK FLOW
    // ----------------------------------------------------
    console.log('\n--- TEST 4: Tokenized Password Reset Flow ---');
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    await User.updateOne(
      { _id: createdUser._id },
      {
        $set: {
          passwordResetTokenHash: tokenHash,
          passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000)
        }
      }
    );

    const resetPassRes = await fetch(`${BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: rawToken,
        newPassword,
        confirmPassword: newPassword
      })
    });
    const resetPassData = await resetPassRes.json();
    if (resetPassRes.status !== 200) {
      throw new Error(`Reset password failed: ${JSON.stringify(resetPassData)}`);
    }

    const newPassLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: newPassword })
    });
    if (newPassLoginRes.status !== 200) {
      throw new Error('Could not log in with updated password');
    }

    await User.deleteOne({ _id: createdUser._id });
    console.log('\n[TEARDOWN] Test user cleanly purged.');
    console.log('\n======================================================');
    console.log('   ALL AUTHENTICATION BACKEND TESTS PASSED!');
    console.log('======================================================\n');
  } finally {
    await mongoose.disconnect();
  }
}

runAuthTests().catch((err) => {
  console.error('\nAUTH TEST SUITE ERROR:', err.message);
  process.exit(1);
});
