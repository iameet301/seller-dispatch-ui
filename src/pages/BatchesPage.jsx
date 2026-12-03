import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import api, { getApiError } from '../api/client';

const STATUS_BADGE = {
  COMPLETED: 'badge badge-green',
  PARTIAL_FAILURE: 'badge badge-amber',
  FAILED: 'badge badge-red',
  PROCESSING: 'badge badge-indigo',
};

export default function BatchesPage() {
  const [batches, setBatches] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchBatches = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/batches?page=${page}&size=10`);
        setBatches(data?.content || []);
        setTotalPages(Math.max(1, data?.page?.totalPages ?? data?.totalPages ?? 1));
      } catch (err) {
        setError(getApiError(err, 'Failed to load upload batches'));
      } finally {
        setLoading(false);
      }
    };
    fetchBatches();
  }, [page]);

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
            <h3 style={{ fontSize: 16 }}>Uploaded Shipping Label Batches</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Open any batch to view or print its aggregated warehouse pick-list.
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={() => navigate('/dashboard')}>
            Upload New PDF
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Batch</th>
                <th>PDF File</th>
                <th>Marketplace</th>
                <th>Orders / Units</th>
                <th>Status</th>
                <th>Uploaded</th>
                <th>Pick-List</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    Loading batches...
                  </td>
                </tr>
              ) : batches.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No label PDFs uploaded yet. Head to Dashboard to drop your first Meesho or Flipkart PDF.
                  </td>
                </tr>
              ) : (
                batches.map((b) => (
                  <tr key={b.batchId}>
                    <td style={{ fontWeight: 700 }}>#{b.batchId}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{b.fileName}</div>
                      {b.errorSummary && (
                        <div style={{ fontSize: 12, color: 'var(--amber-text)', marginTop: 3, maxWidth: 360 }}>
                          {b.errorSummary}
                        </div>
                      )}
                    </td>
                    <td><span className="badge badge-indigo">{b.marketplace}</span></td>
                    <td>
                      {b.totalOrdersParsed} orders • <strong>{b.totalUnitsDeducted} units</strong>
                    </td>
                    <td><span className={STATUS_BADGE[b.status] || 'badge'}>{b.status}</span></td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {b.uploadedAt ? new Date(b.uploadedAt).toLocaleString() : '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-sm btn-sm-indigo"
                        onClick={() => navigate(`/batches/${b.batchId}/pick-list`)}
                      >
                        <ClipboardList size={14} /> Open Pick-List
                      </button>
                    </td>
                  </tr>
                ))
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