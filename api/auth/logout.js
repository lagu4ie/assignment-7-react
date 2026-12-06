
import { clearAuthCookie } from '../../server/auth.js';
import { validateRequest } from '../../server/security.js';

export default function handler(req, res) {
  if (!validateRequest(req, res, 'POST')) return;

  clearAuthCookie(res);

  return res.status(200).json({
    message: 'Logged out successfully.',
  });
}
