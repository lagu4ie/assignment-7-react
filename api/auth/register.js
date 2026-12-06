
import bcrypt from 'bcryptjs';
import sql from '../../server/db.js';
import {
  createToken,
  setAuthCookie,
} from '../../server/auth.js';
import {
  validateRequest,
  isValidEmail,
  isValidPassword,
} from '../../server/security.js';

export default async function handler(req, res) {
  if (!validateRequest(req, res, 'POST')) return;

  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      name.trim().length > 100
    ) {
      return res.status(400).json({
        error: 'Name must contain 2–100 characters.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        error: 'Please enter a valid email address.',
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters and no more than 72 bytes.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Hash the password before storing it.
    const passwordHash = await bcrypt.hash(password, 12);

    // Parameterized queries prevent SQL injection.
    const [user] = await sql`
      INSERT INTO users (name, email, password_hash)
      VALUES (
        ${name.trim()},
        ${normalizedEmail},
        ${passwordHash}
      )
      RETURNING id, name, email
    `;

    const token = await createToken(user);
    setAuthCookie(res, token);

    return res.status(201).json({
      message: 'Account created successfully.',
      user,
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'An account with this email already exists.',
      });
    }

    console.error('Registration failed:', error.code || error.name);

    return res.status(500).json({
      error: 'Unable to create account. Please try again.',
    });
  }
}
