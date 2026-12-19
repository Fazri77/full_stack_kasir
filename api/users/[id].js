import bcrypt from 'bcryptjs';
import { supabase } from '../_lib/supabase.js';
import { requireAuth, sendJson } from '../_lib/auth.js';

export default async function handler(req, res) {
  const authUser = requireAuth(req, res, ['admin']);
  if (!authUser) return;

  const { id } = req.query;
  if (!id) return sendJson(res, 400, { error: 'ID user wajib disertakan' });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('users')
      .select('id, username, name, role, is_active, created_at')
      .eq('id', id)
      .single();

    if (error || !data) return sendJson(res, 404, { error: 'User tidak ditemukan' });
    return sendJson(res, 200, { user: data });
  }

  if (req.method === 'PUT') {
    const { name, password, role, is_active } = req.body || {};
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (role !== undefined) updates.role = role === 'admin' ? 'admin' : 'kasir';
    if (is_active !== undefined) updates.is_active = Boolean(is_active);
    if (password) updates.password_hash = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select('id, username, name, role, is_active, created_at')
      .single();

    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { user: data });
  }

  if (req.method === 'DELETE') {
    if (id === authUser.id) {
      return sendJson(res, 400, { error: 'Tidak dapat menghapus akun yang sedang login' });
    }
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { message: 'User berhasil dihapus' });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
