import sql from '../../server/db.js';
import { getAuthenticatedUser } from '../../server/auth.js';
import { validateRequest } from '../../server/security.js';

export default async function handler(req, res) {
  if (!validateRequest(req, res, 'GET')) return;

  try {
    const session = await getAuthenticatedUser(req);

    if (!session) {
      return res.status(401).json({
        error: 'Authentication required.',
      });
    }

    const rows = await sql`
      SELECT event_data
      FROM favorites
      WHERE user_id = ${session.sub}
      ORDER BY created_at DESC
    `;

    return res.status(200).json({
      favorites: rows.map((row) => row.event_data),
    });
  } catch (error) {
    console.error('Favorites retrieval failed:', error.code || error.name);

    return res.status(500).json({
      error: 'Unable to load favorites.',
    });
  }
}