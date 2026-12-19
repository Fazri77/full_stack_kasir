import bcrypt from 'bcryptjs';
import { supabase } from '../_lib/supabase.js';
import { requireAuth, sendJson } from '../_lib/auth.js';

export default async function handler(req, res) {
  const authUser = requireAuth(req, res, ['admin']);
  if (!authUser) return;

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('users')
      .select('id, username, name, role, is_active, created_at')
      .order('created_at', { ascending: false });

    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { users: data });
  }

  if (req.method === 'POST') {
    const { username, name, password, role = 'kasir', is_active = true } = req.body || {};
    if (!username || !name || !password) {
      return sendJson(res, 400, { error: 'Username, nama, dan password wajib diisi' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const { data, error } = await supabase
      .from('users')
      .insert([{
        username: username.trim(),
        name: name.trim(),
        password_hash,
        role: role === 'admin' ? 'admin' : 'kasir',
        is_active: Boolean(is_active)
      }])
      .select('id, username, name, role, is_active, created_at')
      .single();

    if (error) {
      const status = error.code === '23505' ? 409 : 500;
      return sendJson(res, status, { error: error.code === '23505' ? 'Username sudah digunakan' : error.message });
    }
    return sendJson(res, 201, { user: data });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
