
export function validateRequest(req, res, method) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== method) {
    res.setHeader('Allow', method);
    res.status(405).json({
      error: 'Method not allowed',
    });
    return false;
  }

  // Protect requests that modify application state.
  if (method === 'POST') {
    const origin = req.headers.origin;

    const allowedOrigins = [
      process.env.APP_ORIGIN,
      process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : null,
    ].filter(Boolean);

    if (!origin || !allowedOrigins.includes(origin)) {
      res.status(403).json({
        error: 'Invalid request origin',
      });
      return false;
    }

    const contentType = req.headers['content-type'] || '';

    if (!contentType.startsWith('application/json')) {
      res.status(415).json({
        error: 'JSON content required',
      });
      return false;
    }
  }

  return true;
}

export function isValidEmail(email) {
  return (
    typeof email === 'string' &&
    email.length <= 255 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
}

export function isValidPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    Buffer.byteLength(password, 'utf8') <= 72
  );
}
