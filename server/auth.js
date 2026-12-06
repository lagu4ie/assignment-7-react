
import { SignJWT, jwtVerify } from 'jose';
import { parse, serialize } from 'cookie';

const COOKIE_NAME = 'eventfinder_session';
const SESSION_DURATION = 60 * 60 * 24;

function getSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET is missing or too short');
  }

  return new TextEncoder().encode(secret);
}

// Generate a signed JWT that expires after 24 hours.
export async function createToken(user) {
  return new SignJWT({
    name: user.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setIssuer('eventfinder')
    .setAudience('eventfinder-users')
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getSecret());
}

// Verify the token signature and expiration.
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(
      token,
      getSecret(),
      {
        algorithms: ['HS256'],
        issuer: 'eventfinder',
        audience: 'eventfinder-users',
      }
    );

    return payload;
  } catch {
    return null;
  }
}

// Store the JWT in an HttpOnly cookie.
export function setAuthCookie(res, token) {
  res.setHeader(
    'Set-Cookie',
    serialize(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: SESSION_DURATION,
    })
  );
}

// Remove the authentication cookie during logout.
export function clearAuthCookie(res) {
  res.setHeader(
    'Set-Cookie',
    serialize(COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0,
    })
  );
}

// Retrieve the current user from the request cookie.
export async function getAuthenticatedUser(req) {
  const cookies = parse(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];

  if (!token) {
    return null;
  }

  return verifyToken(token);
}
