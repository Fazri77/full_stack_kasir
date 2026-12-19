import { supabase } from '../_lib/supabase.js';
import { requireAuth, sendJson } from '../_lib/auth.js';

export default async function handler(req, res) {
  const authUser = requireAuth(req, res);
  if (!authUser) return;

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('transactions')
      .select('*, transaction_items(*)')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) return sendJson(res, 500, { error: error.message });
    return sendJson(res, 200, { transactions: data });
  }

  if (req.method === 'POST') {
    const { items = [], discount = 0, tax = 0, paid_amount = 0, payment_method = 'cash' } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return sendJson(res, 400, { error: 'Keranjang belanja tidak boleh kosong' });
    }

    const productIds = items.map((item) => item.product_id);
    const { data: dbProducts, error: prodError } = await supabase
      .from('products')
      .select('id, sku, name, price, stock')
      .in('id', productIds);

    if (prodError) return sendJson(res, 500, { error: prodError.message });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    let subtotal = 0;
    const preparedItems = [];

    for (const item of items) {
      const prod = productMap.get(item.product_id);
      const qty = Number(item.quantity);
      if (!prod) {
        return sendJson(res, 404, { error: `Produk tidak ditemukan (${item.product_id})` });
      }
      if (!qty || qty <= 0) {
        return sendJson(res, 400, { error: `Jumlah tidak valid untuk ${prod.name}` });
      }
      if (prod.stock < qty) {
        return sendJson(res, 400, { error: `Stok ${prod.name} tidak mencukupi (tersedia: ${prod.stock})` });
      }

      const itemSubtotal = Number(prod.price) * qty;
      subtotal += itemSubtotal;
      preparedItems.push({
        product_id: prod.id,
        product_name: prod.name,
        product_sku: prod.sku,
        price: Number(prod.price),
        quantity: qty,
        subtotal: itemSubtotal,
        new_stock: prod.stock - qty
      });
    }

    const discountVal = Math.max(0, Number(discount) || 0);
    const taxVal = Math.max(0, Number(tax) || 0);
    const total = Math.max(0, subtotal - discountVal + taxVal);
    const paidVal = Number(paid_amount) || 0;

    if (paidVal < total) {
      return sendJson(res, 400, { error: 'Jumlah pembayaran kurang dari total tagihan' });
    }

    const changeAmount = paidVal - total;
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    const { data: tx, error: txError } = await supabase
      .from('transactions')
      .insert([{
        invoice_number: invoiceNumber,
        cashier_id: authUser.id,
        cashier_name: authUser.name,
        subtotal,
        tax: taxVal,
        discount: discountVal,
        total,
        paid_amount: paidVal,
        change_amount: changeAmount,
        payment_method
      }])
      .select()
      .single();

    if (txError) return sendJson(res, 500, { error: txError.message });

    const txItemsPayload = preparedItems.map(({ new_stock, ...rest }) => ({
      ...rest,
      transaction_id: tx.id
    }));

    const { data: insertedItems, error: itemsError } = await supabase
      .from('transaction_items')
      .insert(txItemsPayload)
      .select();

    if (itemsError) return sendJson(res, 500, { error: itemsError.message });

    for (const item of preparedItems) {
      await supabase
        .from('products')
        .update({ stock: item.new_stock, updated_at: new Date().toISOString() })
        .eq('id', item.product_id);
    }

    return sendJson(res, 201, {
      transaction: {
        ...tx,
        transaction_items: insertedItems
      }
    });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
