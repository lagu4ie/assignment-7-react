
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
    const { email, password } = req.body || {};

    if (!isValidEmail(email) || !isValidPassword(password)) {
      return res.status(400).json({
        error: 'Please enter a valid email and password.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [user] = await sql`
      SELECT id, name, email, password_hash
      FROM users
      WHERE email = ${normalizedEmail}
    `;

    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password.',
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        error: 'Invalid email or password.',
      });
    }

    const token = await createToken(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      message: 'Login successful.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login failed:', error.code || error.name);

    return res.status(500).json({
      error: 'Unable to log in. Please try again.',
    });
  }
}
