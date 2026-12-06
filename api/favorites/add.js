import sql from '../../server/db.js';
import { getAuthenticatedUser } from '../../server/auth.js';
import { validateRequest } from '../../server/security.js';

export default async function handler(req, res) {
  if (!validateRequest(req, res, 'POST')) return;

  try {
    const session = await getAuthenticatedUser(req);

    if (!session) {
      return res.status(401).json({
        error: 'Authentication required.',
      });
    }

    const { event } = req.body || {};

    if (
      !event ||
      typeof event !== 'object' ||
      Array.isArray(event) ||
      typeof event.id !== 'string' ||
      !event.id.trim() ||
      event.id.length > 255 ||
      typeof event.name !== 'string' ||
      !event.name.trim()
    ) {
      return res.status(400).json({
        error: 'Invalid event data.',
      });
    }

    if (Buffer.byteLength(JSON.stringify(event), 'utf8') > 100000) {
      return res.status(413).json({
        error: 'Event data is too large.',
      });
    }

    await sql`
      INSERT INTO favorites (user_id, event_id, event_data)
      VALUES (
        ${session.sub},
        ${event.id},
        ${sql.json(event)}
      )
      ON CONFLICT (user_id, event_id) DO NOTHING
    `;

    return res.status(200).json({
      message: 'Event saved successfully.',
    });
  } catch (error) {
    console.error('Add favorite failed:', error.code || error.name);

    return res.status(500).json({
      error: 'Unable to save event.',
    });
  }
}