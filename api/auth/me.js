
import sql from '../../server/db.js';
import {
  getAuthenticatedUser,
  clearAuthCookie,
} from '../../server/auth.js';
import { validateRequest } from '../../server/security.js';

export default async function handler(req, res) {
  if (!validateRequest(req, res, 'GET')) return;

  try {
    const session = await getAuthenticatedUser(req);

    if (!session) {
      clearAuthCookie(res);

      return res.status(401).json({
        error: 'Authentication required.',
      });
    }

    const [user] = await sql`
      SELECT id, name, email
      FROM users
      WHERE id = ${session.sub}
    `;

    if (!user) {
      clearAuthCookie(res);

      return res.status(401).json({
        error: 'User not found.',
      });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error('Session check failed:', error.code || error.name);

    return res.status(500).json({
      error: 'Unable to verify session.',
    });
  }
}
