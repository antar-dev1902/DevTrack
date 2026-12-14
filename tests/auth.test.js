import test from 'node:test';
import assert from 'node:assert/strict';
import { registerUser, loginUser } from '../src/services/authService.js';

test('1. Register a new user with valid information', () => {
  const regResult = registerUser(
    {
      name: 'Taylor Swift',
      email: 'taylor@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    },
    [],
  );

  assert.equal(regResult.success, true);
  assert.equal(regResult.user.name, 'Taylor Swift');
  assert.equal(regResult.user.email, 'taylor@example.com');
  assert.equal(regResult.user.password, undefined);
  assert.equal(regResult.account.password, 'password123');
});

test('2. Duplicate email registration is rejected (case-insensitive)', () => {
  const first = registerUser(
    {
      name: 'Taylor Swift',
      email: 'taylor@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    },
    [],
  );

  const dupResult = registerUser(
    {
      name: 'Taylor S.',
      email: 'TAYLOR@EXAMPLE.COM',
      password: 'password456',
      confirmPassword: 'password456',
    },
    [first.account],
  );

  assert.equal(dupResult.success, false);
  assert.match(dupResult.errors.email, /already exists/i);
});

test('3. Log in with an unknown email is rejected', () => {
  const loginResult = loginUser(
    {
      email: 'nonexistent@example.com',
      password: 'password123',
    },
    [],
  );

  assert.equal(loginResult.success, false);
  assert.match(loginResult.errors.form, /No account found/i);
});

test('4. Log in with an incorrect password is rejected', () => {
  const reg = registerUser(
    {
      name: 'Taylor Swift',
      email: 'taylor@example.com',
      password: 'correctPassword',
      confirmPassword: 'correctPassword',
    },
    [],
  );

  const wrongPwResult = loginUser(
    {
      email: 'taylor@example.com',
      password: 'wrongPassword',
    },
    [reg.account],
  );

  assert.equal(wrongPwResult.success, false);
  assert.match(wrongPwResult.errors.form, /Incorrect password/i);
});

test('5. Log in with correct credentials succeeds (case-insensitive email) without exposing password', () => {
  const reg = registerUser(
    {
      name: 'Morgan Freeman',
      email: 'morgan@example.com',
      password: 'securePassword99',
      confirmPassword: 'securePassword99',
    },
    [],
  );

  const loginResult = loginUser(
    {
      email: 'MORGAN@EXAMPLE.COM',
      password: 'securePassword99',
    },
    [reg.account],
  );

  assert.equal(loginResult.success, true);
  assert.equal(loginResult.user.name, 'Morgan Freeman');
  assert.equal(loginResult.user.password, undefined);
});

test('6. Field validation errors are clear and accurate', () => {
  const emptyName = registerUser({ name: '', email: 'test@example.com', password: 'password123', confirmPassword: 'password123' });
  assert.equal(emptyName.errors.name, 'Full name is required.');

  const badEmail = registerUser({ name: 'Bob', email: 'notanemail', password: 'password123', confirmPassword: 'password123' });
  assert.equal(badEmail.errors.email, 'Please enter a valid email address.');

  const shortPw = registerUser({ name: 'Bob', email: 'bob@example.com', password: '123', confirmPassword: '123' });
  assert.equal(shortPw.errors.password, 'Password must be at least 6 characters.');

  const mismatch = registerUser({ name: 'Bob', email: 'bob@example.com', password: 'password123', confirmPassword: 'differentPassword' });
  assert.equal(mismatch.errors.confirmPassword, 'Passwords do not match.');
});
