const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

function validateRegistrationInput({ name, email, password, address }) {
  const errors = [];

  if (!name || name.trim().length < 20 || name.trim().length > 60) {
    errors.push('Name must be between 20 and 60 characters');
  }

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    errors.push('Valid email is required');
  }

  if (!address || address.trim().length > 400) {
    errors.push('Address must be provided and under 400 characters');
  }

  if (!password || !passwordRegex.test(password)) {
    errors.push('Password must be 8-16 characters and contain at least one uppercase letter and one special character');
  }

  return errors;
}

function validateLoginInput({ email, password }) {
  const errors = [];
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    errors.push('Valid email is required');
  }
  if (!password) {
    errors.push('Password is required');
  }
  return errors;
}

module.exports = {
  validateRegistrationInput,
  validateLoginInput,
};
