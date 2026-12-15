import { registerUser, loginUser } from '../src/services/authService.js';

describe('Authentication Service (authService)', () => {
  let registeredUsers;

  beforeEach(() => {
    registeredUsers = [];
  });

  describe('User Registration', () => {
    test('registers a new user with valid information', () => {
      const regResult = registerUser(
        {
          name: 'Taylor Swift',
          email: 'taylor@example.com',
          password: 'password123',
          confirmPassword: 'password123',
        },
        registeredUsers,
      );

      expect(regResult.success).toBe(true);
      expect(regResult.user.name).toBe('Taylor Swift');
      expect(regResult.user.email).toBe('taylor@example.com');
      expect(regResult.user.password).toBeUndefined();
      expect(regResult.account).toEqual({
        ...regResult.user,
        password: 'password123',
      });
    });

    test('rejects duplicate email registration', () => {
      const first = registerUser(
        {
          name: 'Taylor Swift',
          email: 'taylor@example.com',
          password: 'password123',
          confirmPassword: 'password123',
        },
        registeredUsers,
      );
      registeredUsers.push(first.account);

      const dupResult = registerUser(
        {
          name: 'Taylor Duplicate',
          email: 'taylor@example.com',
          password: 'password456',
          confirmPassword: 'password456',
        },
        registeredUsers,
      );

      expect(dupResult.success).toBe(false);
      expect(dupResult.errors.email).toBeDefined();
      expect(dupResult.errors.email).toMatch(/already exists/i);
    });

    test('enforces case-insensitive email validation during registration', () => {
      const first = registerUser(
        {
          name: 'Taylor Swift',
          email: 'taylor@example.com',
          password: 'password123',
          confirmPassword: 'password123',
        },
        registeredUsers,
      );
      registeredUsers.push(first.account);

      const dupResult = registerUser(
        {
          name: 'Taylor S.',
          email: 'TAYLOR@EXAMPLE.COM',
          password: 'password456',
          confirmPassword: 'password456',
        },
        registeredUsers,
      );

      expect(dupResult.success).toBe(false);
      expect(dupResult.errors.email).toBeDefined();
      expect(dupResult.errors.email).toMatch(/already exists/i);
    });
  });

  describe('Registration Field Validation', () => {
    test('rejects empty name', () => {
      const emptyName = registerUser(
        {
          name: '',
          email: 'test@example.com',
          password: 'password123',
          confirmPassword: 'password123',
        },
        registeredUsers,
      );

      expect(emptyName.success).toBe(false);
      expect(emptyName.errors).toEqual({ name: 'Full name is required.' });
    });

    test('rejects invalid email format', () => {
      const badEmail = registerUser(
        {
          name: 'Bob',
          email: 'notanemail',
          password: 'password123',
          confirmPassword: 'password123',
        },
        registeredUsers,
      );

      expect(badEmail.success).toBe(false);
      expect(badEmail.errors.email).toBe('Please enter a valid email address.');
    });

    test('rejects short password (< 6 characters)', () => {
      const shortPw = registerUser(
        {
          name: 'Bob',
          email: 'bob@example.com',
          password: '123',
          confirmPassword: '123',
        },
        registeredUsers,
      );

      expect(shortPw.success).toBe(false);
      expect(shortPw.errors.password).toBe('Password must be at least 6 characters.');
    });

    test('rejects password confirmation mismatch', () => {
      const mismatch = registerUser(
        {
          name: 'Bob',
          email: 'bob@example.com',
          password: 'password123',
          confirmPassword: 'differentPassword',
        },
        registeredUsers,
      );

      expect(mismatch.success).toBe(false);
      expect(mismatch.errors.confirmPassword).toBe('Passwords do not match.');
    });
  });

  describe('User Login', () => {
    test('rejects login with an unknown email', () => {
      const loginResult = loginUser(
        {
          email: 'nonexistent@example.com',
          password: 'password123',
        },
        registeredUsers,
      );

      expect(loginResult.success).toBe(false);
      expect(loginResult.errors.form).toBeDefined();
      expect(loginResult.errors.form).toMatch(/No account found/i);
    });

    test('rejects login with an incorrect password', () => {
      const reg = registerUser(
        {
          name: 'Taylor Swift',
          email: 'taylor@example.com',
          password: 'correctPassword',
          confirmPassword: 'correctPassword',
        },
        registeredUsers,
      );
      registeredUsers.push(reg.account);

      const wrongPwResult = loginUser(
        {
          email: 'taylor@example.com',
          password: 'wrongPassword',
        },
        registeredUsers,
      );

      expect(wrongPwResult.success).toBe(false);
      expect(wrongPwResult.errors.form).toBeDefined();
      expect(wrongPwResult.errors.form).toMatch(/Incorrect password/i);
    });

    test('logs in with correct credentials (case-insensitive email) and does not expose password', () => {
      const reg = registerUser(
        {
          name: 'Morgan Freeman',
          email: 'morgan@example.com',
          password: 'securePassword99',
          confirmPassword: 'securePassword99',
        },
        registeredUsers,
      );
      registeredUsers.push(reg.account);

      const loginResult = loginUser(
        {
          email: 'MORGAN@EXAMPLE.COM',
          password: 'securePassword99',
        },
        registeredUsers,
      );

      expect(loginResult.success).toBe(true);
      expect(loginResult.user.name).toBe('Morgan Freeman');
      expect(loginResult.user.email).toBe('morgan@example.com');
      expect(loginResult.user.password).toBeUndefined();
    });
  });
});
