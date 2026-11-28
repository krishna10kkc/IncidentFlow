import jwt from 'jsonwebtoken';

/**
 * Generate JWT and optionally configure HTTP-only cookie
 */
export const generateToken = (res, userId) => {
  const secret = process.env.JWT_SECRET || 'incidentflow_secret_key_development_only';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  const token = jwt.sign({ id: userId }, secret, {
    expiresIn,
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const cookieSecure = process.env.COOKIE_SECURE === 'true' || isProduction;

  // Set HTTP-only cookie
  if (res && res.cookie) {
    res.cookie('token', token, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: isProduction ? 'none' : 'lax', // Support cross-origin on deployment (e.g. Vercel to Render)
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }

  return token;
};

export const clearTokenCookie = (res) => {
  if (res && res.clearCookie) {
    const isProduction = process.env.NODE_ENV === 'production';
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true' || isProduction,
      sameSite: isProduction ? 'none' : 'lax',
    });
  }
};
