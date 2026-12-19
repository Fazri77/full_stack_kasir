import { supabase } from '../_lib/supabase.js';
import { requireAuth, sendJson } from '../_lib/auth.js';

export default async function handler(req, res) {
  const authUser = requireAuth(req, res);
  if (!authUser) return;

  const { id } = req.query;
  if (!id) return sendJson(res, 400, { error: 'ID produk wajib disertakan' });

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
    if (error || !data) return sendJson(res, 404, { error: 'Produk tidak ditemukan' });
    return sendJson(res, 200, { product: data });
  }

  if (req.method === 'PUT') {
    const { sku, name, category, price, stock, image_url, is_active } = req.body || {};
    const updates = { updated_at: new Date().toISOString() };

    if (sku !== undefined) updates.sku = sku.trim();
    if (name !== undefined) updates.name = name.trim();
    if (category !== undefined) updates.category = category.trim();
    if (price !== undefined) updates.price = Number(price);
    if (stock !== undefined) updates.stock = Number(stock);
    if (image_url !== undefined) updates.image_url = image_url ? image_url.trim() : null;
    if (is_active !== undefined) updates.is_active = Boolean(is_active);

    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { product: data });
  }

  if (req.method === 'DELETE') {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { message: 'Produk berhasil dihapus' });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
