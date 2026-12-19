import { supabase } from '../_lib/supabase.js';
import { requireAuth, sendJson } from '../_lib/auth.js';

export default async function handler(req, res) {
  const authUser = requireAuth(req, res);
  if (!authUser) return;

  const { id } = req.query;
  if (!id) return sendJson(res, 400, { error: 'ID transaksi wajib disertakan' });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('transactions')
      .select('*, transaction_items(*)')
      .eq('id', id)
      .single();

    if (error || !data) return sendJson(res, 404, { error: 'Transaksi tidak ditemukan' });
    return sendJson(res, 200, { transaction: data });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
