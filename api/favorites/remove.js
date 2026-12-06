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

    const { eventId } = req.body || {};

    if (
      typeof eventId !== 'string' ||
      !eventId.trim() ||
      eventId.length > 255
    ) {
      return res.status(400).json({
        error: 'Invalid event ID.',
      });
    }

    await sql`
      DELETE FROM favorites
      WHERE user_id = ${session.sub}
      AND event_id = ${eventId}
    `;

    return res.status(200).json({
      message: 'Event removed successfully.',
    });
  } catch (error) {
    console.error('Remove favorite failed:', error.code || error.name);

    return res.status(500).json({
      error: 'Unable to remove event.',
    });
  }
}