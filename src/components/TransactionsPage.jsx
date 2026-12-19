import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { apiFetch, formatDateTime, formatRupiah } from '../utils/api';
import ReceiptModal from './ReceiptModal';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/transactions')
      .then((data) => setTransactions(data.transactions || []))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Riwayat Transaksi</h2>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 8, marginBottom: 14 }}>
          {error}
        </div>
      )}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>No. Invoice</th>
              <th>Tanggal</th>
              <th>Kasir</th>
              <th>Metode</th>
              <th>Total</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td style={{ fontWeight: 600 }}>{tx.invoice_number}</td>
                <td>{formatDateTime(tx.created_at)}</td>
                <td>{tx.cashier_name}</td>
                <td style={{ textTransform: 'uppercase' }}>{tx.payment_method}</td>
                <td style={{ fontWeight: 700 }}>{formatRupiah(tx.total)}</td>
                <td>
                  <button className="btn btn-outline btn-sm" onClick={() => setSelectedTx(tx)}>
                    <Printer size={14} />
                    Cetak Struk
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ReceiptModal transaction={selectedTx} onClose={() => setSelectedTx(null)} />
    </div>
  );
}
