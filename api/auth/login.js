import bcrypt from 'bcryptjs';
import { supabase } from '../_lib/supabase.js';
import { signToken, sendJson } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const { username, password } = req.body || {};
  if (!username || !password) {
    return sendJson(res, 400, { error: 'Username dan password wajib diisi' });
  }

  const { data: user, error } = await supabase
    .from('users')
    .select('id, username, name, password_hash, role, is_active')
    .eq('username', username.trim())
    .single();

  if (error || !user) {
    return sendJson(res, 401, { error: 'Username atau password salah' });
  }

  if (!user.is_active) {
    return sendJson(res, 403, { error: 'Akun dinonaktifkan. Hubungi admin.' });
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return sendJson(res, 401, { error: 'Username atau password salah' });
  }

  const token = signToken(user);
  return sendJson(res, 200, {
    token,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role
    }
  });
}
