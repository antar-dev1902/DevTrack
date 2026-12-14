const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function validateAuthFields({ name, email, password, confirmPassword }, { requireName = false, requireConfirm = false } = {}) {
  const errors = {};
  const trimmedName = String(name || '').trim();
  const normalizedEmail = normalizeEmail(email);
  const rawPassword = String(password || '');

  if (requireName && !trimmedName) {
    errors.name = 'Full name is required.';
  }

  if (!normalizedEmail) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!rawPassword.trim()) {
    errors.password = 'Password is required.';
  } else if (rawPassword.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (requireConfirm) {
    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm password is required.';
    } else if (rawPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return { errors, trimmedName, normalizedEmail, rawPassword };
}

/**
 * Validates and creates a new local user account.
 */
export function registerUser({ name, email, password, confirmPassword }, users = []) {
  const { errors, trimmedName, normalizedEmail, rawPassword } = validateAuthFields(
    { name, email, password, confirmPassword },
    { requireName: true, requireConfirm: confirmPassword !== undefined },
  );

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  if (users.some((u) => normalizeEmail(u.email) === normalizedEmail)) {
    return {
      success: false,
      errors: { email: 'An account with this email address already exists. Please log in instead.' },
    };
  }

  const user = {
    id: `u-${Date.now()}`,
    email: normalizedEmail,
    name: trimmedName,
    developerPath: 'Frontend Developer',
    bio: `${trimmedName}’s developer journey — learning and building on DevTrack.`,
    avatarInitials: trimmedName.charAt(0).toUpperCase() || 'U',
    skills: ['React', 'JavaScript', 'HTML', 'CSS'],
    hackathonsCount: 0,
    github: 'https://github.com/',
    linkedin: 'https://linkedin.com/',
  };

  return {
    success: true,
    user,
    account: { ...user, password: rawPassword },
  };
}

/**
 * Validates credentials against locally stored accounts.
 */
export function loginUser({ email, password }, users = []) {
  const { errors, normalizedEmail, rawPassword } = validateAuthFields({ email, password });

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  const account = users.find((u) => normalizeEmail(u.email) === normalizedEmail);
  if (!account) {
    return {
      success: false,
      errors: { form: 'No account found with this email address. Please check your email or sign up.' },
    };
  }

  if (account.password !== rawPassword) {
    return {
      success: false,
      errors: { form: 'Incorrect password. Please try again.' },
    };
  }

  const { password: _password, ...user } = account;
  return { success: true, user };
}
