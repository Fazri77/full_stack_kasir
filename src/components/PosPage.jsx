import { useEffect, useState } from 'react';
import { Search, ShoppingCart, Plus, Minus, Trash2, CheckCircle } from 'lucide-react';
import { apiFetch, formatRupiah } from '../utils/api';
import ReceiptModal from './ReceiptModal';

export default function PosPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [receiptTx, setReceiptTx] = useState(null);

  async function loadProducts() {
    try {
      const data = await apiFetch('/api/products?activeOnly=true');
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const categories = ['Semua', ...new Set(products.map((p) => p.category).filter(Boolean))];
  const filteredProducts = products.filter((p) => {
    const matchCat = category === 'Semua' || p.category === category;
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  function addToCart(product) {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }

  function updateQty(id, delta) {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (nextQty > item.stock) return item;
          return { ...item, quantity: nextQty };
        })
        .filter(Boolean)
    );
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }

  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const total = Math.max(0, subtotal - (Number(discount) || 0));
  const change = Math.max(0, (Number(paidAmount) || 0) - total);

  async function handleCheckout() {
    setError('');
    if (cart.length === 0) {
      setError('Keranjang masih kosong');
      return;
    }
    const paid = Number(paidAmount) || 0;
    if (paid < total) {
      setError('Jumlah bayar kurang dari total tagihan');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({ product_id: item.id, quantity: item.quantity })),
          discount: Number(discount) || 0,
          tax: 0,
          paid_amount: paid,
          payment_method: paymentMethod
        })
      });
      setReceiptTx(data.transaction);
      setCart([]);
      setDiscount(0);
      setPaidAmount('');
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Kasir / Transaksi</h2>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 8, marginBottom: 14 }}>
          {error}
        </div>
      )}

      <div className="pos-grid">
        <div>
          <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={16} style={{ position: 'absolute', left: 10, top: 11, color: '#64748b' }} />
              <input
                className="input"
                style={{ paddingLeft: 34 }}
                placeholder="Cari nama produk atau SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="input" style={{ width: 'auto', minWidth: 150 }} value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="products-grid">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="product-card"
                style={{ opacity: product.stock <= 0 ? 0.55 : 1 }}
                onClick={() => addToCart(product)}
              >
                <img
                  className="product-thumb"
                  src={product.image_url || 'https://placehold.co/300x200?text=Produk'}
                  alt={product.name}
                />
                <div className="product-info">
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{product.sku} • {product.category}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{product.name}</div>
                  <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6 }}>
                    <span style={{ fontWeight: 700, color: '#2563eb' }}>{formatRupiah(product.price)}</span>
                    <span className={`badge ${product.stock > 0 ? 'badge-green' : 'badge-red'}`}>
                      Stok: {product.stock}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ position: 'sticky', top: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid #e2e8f0' }}>
            <ShoppingCart size={18} />
            <h3 style={{ fontWeight: 700 }}>Keranjang ({cart.length})</h3>
          </div>

          {cart.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center', padding: '24px 0' }}>
              Klik produk di sebelah kiri untuk menambahkan ke keranjang.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 280, overflowY: 'auto', marginBottom: 14 }}>
              {cart.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{formatRupiah(item.price)}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => updateQty(item.id, -1)}><Minus size={12} /></button>
                    <span style={{ minWidth: 22, textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                    <button className="btn btn-outline btn-sm" onClick={() => updateQty(item.id, 1)}><Plus size={12} /></button>
                    <button className="btn btn-outline btn-sm" onClick={() => removeFromCart(item.id)}><Trash2 size={12} color="#dc2626" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '0.9rem' }}>Diskon (Rp)</span>
              <input
                className="input"
                type="number"
                min="0"
                style={{ width: 130, textAlign: 'right' }}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', paddingTop: 6 }}>
              <span>Total</span>
              <span style={{ color: '#2563eb' }}>{formatRupiah(total)}</span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 500, marginBottom: 4 }}>Metode Pembayaran</label>
              <select className="input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="cash">Tunai (Cash)</option>
                <option value="qris">QRIS</option>
                <option value="transfer">Transfer Bank</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 500, marginBottom: 4 }}>Jumlah Bayar (Rp)</label>
              <input
                className="input"
                type="number"
                min="0"
                placeholder="Masukkan nominal bayar"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#16a34a', fontWeight: 600 }}>
              <span>Kembalian</span>
              <span>{formatRupiah(change)}</span>
            </div>

            <button
              className="btn btn-primary"
              disabled={loading || cart.length === 0}
              onClick={handleCheckout}
              style={{ width: '100%', padding: '12px', fontSize: '0.95rem', marginTop: 4 }}
            >
              <CheckCircle size={18} />
              {loading ? 'Memproses...' : 'Bayar & Cetak Struk'}
            </button>
          </div>
        </div>
      </div>

      <ReceiptModal transaction={receiptTx} onClose={() => setReceiptTx(null)} />
    </div>
  );
}
