import { supabase } from '../_lib/supabase.js';
import { requireAuth, sendJson } from '../_lib/auth.js';

export default async function handler(req, res) {
  const authUser = requireAuth(req, res);
  if (!authUser) return;

  if (req.method === 'GET') {
    const { search = '', category = '', activeOnly = 'false' } = req.query;
    let query = supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (activeOnly === 'true') {
      query = query.eq('is_active', true);
    }
    if (category && category !== 'Semua') {
      query = query.eq('category', category);
    }
    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { products: data });
  }

  if (req.method === 'POST') {
    const { sku, name, category = 'Umum', price, stock = 0, image_url = '', is_active = true } = req.body || {};
    if (!sku || !name || price === undefined) {
      return sendJson(res, 400, { error: 'SKU, nama produk, dan harga wajib diisi' });
    }

    const { data, error } = await supabase
      .from('products')
      .insert([{
        sku: sku.trim(),
        name: name.trim(),
        category: category.trim() || 'Umum',
        price: Number(price),
        stock: Number(stock),
        image_url: image_url ? image_url.trim() : null,
        is_active: Boolean(is_active)
      }])
      .select()
      .single();

    if (error) {
      const status = error.code === '23505' ? 409 : 500;
      return sendJson(res, status, { error: error.code === '23505' ? 'SKU sudah terdaftar' : error.message });
    }
    return sendJson(res, 201, { product: data });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
