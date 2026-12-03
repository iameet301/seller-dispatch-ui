import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import api, { getApiError } from '../api/client';

const MOVEMENT_BADGE = {
  RESTOCK: 'badge badge-green',
  DISPATCH: 'badge badge-red',
  CUSTOMER_RETURN: 'badge badge-indigo',
  RETURN: 'badge badge-indigo',
};

export default function LedgerPage() {
  const [entries, setEntries] = useState([]);
  const [skus, setSkus] = useState([]);
  const [selectedSkuId, setSelectedSkuId] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/skus?page=0&size=100')
      .then(({ data }) => setSkus(data?.content || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchLedger = async () => {
      setLoading(true);
      setError('');
      try {
        const query = new URLSearchParams({ page: String(page), size: '15' });
        if (selectedSkuId) query.set('skuId', selectedSkuId);

        const { data } = await api.get(`/inventory/ledger?${query.toString()}`);
        setEntries(data?.content || []);
        setTotalPages(Math.max(1, data?.page?.totalPages ?? data?.totalPages ?? 1));
      } catch (err) {
        setError(getApiError(err, 'Failed to load stock ledger'));
      } finally {
        setLoading(false);
      }
    };
    fetchLedger();
  }, [page, selectedSkuId]);

  const handleFilterChange = (value) => {
    setSelectedSkuId(value);
    setPage(0);
  };

  return (
    <>
      {error && (
        <div className="banner banner-error">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)' }} className="toolbar">
          <div>
            <h3 style={{ fontSize: 16 }}>Immutable Stock Ledger</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Every opening balance, PDF dispatch deduction, manual restock, and RTO return in chronological order.
            </p>
          </div>

          <select
            className="input"
            style={{ width: 240 }}
            value={selectedSkuId}
            onChange={(e) => handleFilterChange(e.target.value)}
          >
            <option value="">All SKUs</option>
            {skus.map((s) => (
              <option key={s.id} value={s.id}>
                {s.skuCode} — {s.productName}
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>SKU</th>
                <th>Movement</th>
                <th>Change</th>
                <th>Balance After</th>
                <th>Order / Batch</th>
                <th>Notes</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    Loading audit trail...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No stock movements recorded yet.
                  </td>
                </tr>
              ) : (
                entries.map((row) => {
                  const isPositive = row.quantityChange > 0;
                  return (
                    <tr key={row.id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>#{row.id}</td>
                      <td>
                        <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 13 }}>{row.skuCode}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{row.productName}</div>
                      </td>
                      <td>
                        <span className={MOVEMENT_BADGE[row.movementType] || 'badge'}>
                          {row.movementType}
                        </span>
                      </td>
                      <td
                        style={{
                          fontWeight: 700,
                          color: isPositive ? 'var(--green-text)' : 'var(--red-text)',
                        }}
                      >
                        {isPositive ? `+${row.quantityChange}` : row.quantityChange}
                      </td>
                      <td style={{ fontWeight: 700 }}>{row.balanceAfter}</td>
                      <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {row.referenceOrderId || (row.uploadBatchId ? `Batch #${row.uploadBatchId}` : '—')}
                      </td>
                      <td style={{ fontSize: 13, maxWidth: 280 }}>{row.notes || '—'}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span>
            Page {page + 1} of {totalPages}
          </span>
          <div className="action-row">
            <button
              type="button"
              className="btn-secondary"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={15} /> Prev
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}