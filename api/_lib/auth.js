import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

export function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export function sendJson(res, status, data) {
  res.status(status).json(data);
}

export function requireAuth(req, res, allowedRoles = []) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    sendJson(res, 401, { error: 'Unauthorized: Token tidak ditemukan' });
    return null;
  }

  try {
    const decoded = verifyToken(token);
    if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
      sendJson(res, 403, { error: 'Forbidden: Akses ditolak' });
      return null;
    }
    return decoded;
  } catch {
    sendJson(res, 401, { error: 'Unauthorized: Token tidak valid atau kadaluarsa' });
    return null;
  }
}
