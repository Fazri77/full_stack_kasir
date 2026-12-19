import { Printer, X } from 'lucide-react';
import { formatDateTime, formatRupiah } from '../utils/api';

export default function ReceiptModal({ transaction, onClose }) {
  if (!transaction) return null;

  const items = transaction.transaction_items || [];

  return (
    <div className="modal-backdrop">
      <div className="modal-box" style={{ maxWidth: 380 }}>
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ fontWeight: 700 }}>Struk Pembayaran</h3>
          <button className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div id="printable-receipt" className="receipt-paper">
          <div style={{ textAlign: 'center', marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>KASIRKU POS</div>
            <div>Jl. Contoh No. 123, Indonesia</div>
            <div>Telp: 0812-3456-7890</div>
          </div>

          <div style={{ borderTop: '1px dashed #000', borderBottom: '1px dashed #000', padding: '6px 0', marginBottom: 8, fontSize: 12 }}>
            <div>No: {transaction.invoice_number}</div>
            <div>Tgl: {formatDateTime(transaction.created_at)}</div>
            <div>Kasir: {transaction.cashier_name}</div>
            <div>Bayar: {String(transaction.payment_method || 'cash').toUpperCase()}</div>
          </div>

          <div style={{ marginBottom: 8 }}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 5 }}>
                <div>{item.product_name}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{item.quantity} x {formatRupiah(item.price)}</span>
                  <span>{formatRupiah(item.subtotal)}</span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px dashed #000', paddingTop: 6, fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal</span>
              <span>{formatRupiah(transaction.subtotal)}</span>
            </div>
            {Number(transaction.discount) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Diskon</span>
                <span>-{formatRupiah(transaction.discount)}</span>
              </div>
            )}
            {Number(transaction.tax) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Pajak</span>
                <span>{formatRupiah(transaction.tax)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 14, marginTop: 4 }}>
              <span>TOTAL</span>
              <span>{formatRupiah(transaction.total)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
              <span>Tunai/Bayar</span>
              <span>{formatRupiah(transaction.paid_amount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Kembali</span>
              <span>{formatRupiah(transaction.change_amount)}</span>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 12, borderTop: '1px dashed #000', paddingTop: 8 }}>
            <div>Terima kasih atas kunjungan Anda!</div>
            <div>Barang yang sudah dibeli tidak dapat ditukar.</div>
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => window.print()}>
            <Printer size={16} />
            Cetak Struk
          </button>
          <button className="btn btn-outline" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>
  );
}
