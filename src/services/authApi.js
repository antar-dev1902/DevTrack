import { apiClient, hosted } from './api.js';
import { normalizeEmail, registerUser, loginUser } from './authService.js';
import initialProjects from '../data/projectsData.js';
import { createUserProgress, fetchUserLearningPreferences } from './progressApi.js';

// Only the local development server uses the original mock account endpoints.
async function authenticate(path, form) {
  const result = await apiClient.post(path, form);
  if (result.success) localStorage.setItem('devtrack_demo_token', result.token);
  return result;
}

export function endSession() {
  if (!hosted) return;
  apiClient.post('/logout', {}).catch(() => {});
  localStorage.removeItem('devtrack_demo_token');
}

function toHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSalt() {
  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    return toHex(bytes);
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (globalThis.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return toHex(new Uint8Array(digest));
  }
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

export async function registerUserApi({ name, email, password, confirmPassword }) {
  if (hosted) return authenticate('/signup', { name, email, password, confirmPassword });
  const validation = registerUser({ name, email, password, confirmPassword }, []);
  if (!validation.success) {
    return validation;
  }

  const normalizedEmail = normalizeEmail(email);
  const existingCreds = await apiClient.get(`/credentials?email=${encodeURIComponent(normalizedEmail)}`);
  if (Array.isArray(existingCreds) && existingCreds.length > 0) {
    return {
      success: false,
      errors: { email: 'An account with this email address already exists. Please log in instead.' },
    };
  }

  const existingUsers = await apiClient.get(`/users?email=${encodeURIComponent(normalizedEmail)}`);
  let savedUser;
  if (Array.isArray(existingUsers) && existingUsers.length > 0) {
    savedUser = await apiClient.patch(`/users/${encodeURIComponent(existingUsers[0].id)}`, {
      name: validation.user.name,
    });
  } else {
    savedUser = await apiClient.post('/users', validation.user);
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(String(password), salt);

  await apiClient.post('/credentials', {
    id: `cred-${savedUser.id}`,
    userId: savedUser.id,
    email: normalizedEmail,
    salt,
    passwordHash,
  });

  // Initialize user-specific progress at 0% and default learning preferences
  await createUserProgress(savedUser.id, initialProjects);
  await fetchUserLearningPreferences(savedUser.id);

  return { success: true, user: savedUser };
}

export async function loginUserApi({ email, password }) {
  if (hosted) return authenticate('/login', { email, password });
  // Reuse authService field validation without touching authService.js
  const fieldCheck = loginUser({ email, password }, []);
  if (!fieldCheck.success && (fieldCheck.errors?.email || fieldCheck.errors?.password)) {
    return fieldCheck;
  }

  const normalizedEmail = normalizeEmail(email);
  const creds = await apiClient.get(`/credentials?email=${encodeURIComponent(normalizedEmail)}`);

  if (!Array.isArray(creds) || creds.length === 0) {
    const users = await apiClient.get(`/users?email=${encodeURIComponent(normalizedEmail)}`);
    if (Array.isArray(users) && users.length > 0) {
      return {
        success: false,
        errors: {
          form: 'This account does not have verified credentials yet. Please sign up to set your password and activate your account.',
        },
      };
    }
    return {
      success: false,
      errors: {
        form: 'No account found with this email address. Please check your email or sign up.',
      },
    };
  }

  const cred = creds[0];
  const computedHash = await hashPassword(String(password), cred.salt);
  if (computedHash !== cred.passwordHash) {
    return {
      success: false,
      errors: { form: 'Incorrect password. Please try again.' },
    };
  }

  const user = await apiClient.get(`/users/${encodeURIComponent(cred.userId)}`);
  return { success: true, user };
}
