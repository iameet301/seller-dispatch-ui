import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, AlertTriangle } from 'lucide-react';
import api, { getApiError } from '../api/client';

export default function PickListPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pickList, setPickList] = useState(null);
  const [checkedIds, setCheckedIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPickList = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/batches/${id}/pick-list`);
        setPickList(data);
      } catch (err) {
        setError(getApiError(err, 'Failed to load pick-list'));
      } finally {
        setLoading(false);
      }
    };
    fetchPickList();
  }, [id]);

  const toggleItem = (skuId) => {
    setCheckedIds((prev) => ({ ...prev, [skuId]: !prev[skuId] }));
  };

  if (loading) {
    return <div className="card">Loading pick-list for Batch #{id}...</div>;
  }

  if (error) {
    return (
      <div className="banner banner-error">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
        <button className="btn-secondary" onClick={() => navigate('/batches')}>
          Back to Batches
        </button>
      </div>
    );
  }

  const items = pickList?.items || [];
  const packedCount = items.filter((item) => checkedIds[item.skuId]).length;

  return (
    <>
      <div className="toolbar no-print">
        <button type="button" className="btn-secondary" onClick={() => navigate('/batches')}>
          <ArrowLeft size={15} /> Back to Batches
        </button>

        <button type="button" className="btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> Print Pick-List
        </button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border)' }} className="toolbar">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h2 style={{ fontSize: 19 }}>Warehouse Pick-List — Batch #{pickList.batchId}</h2>
              <span className="badge badge-indigo">{pickList.marketplace}</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              File: {pickList.fileName} • Uploaded:{' '}
              {pickList.uploadedAt ? new Date(pickList.uploadedAt).toLocaleString() : '—'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 20, textAlign: 'right' }}>
            <div>
              <div className="kpi-label">Unique SKUs</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{pickList.totalUniqueSkus}</div>
            </div>
            <div>
              <div className="kpi-label">Total Units to Pack</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--indigo)' }}>
                {pickList.totalUnitsToPack}
              </div>
            </div>
            <div className="no-print">
              <div className="kpi-label">Checked Off</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--green-text)' }}>
                {packedCount}/{items.length}
              </div>
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 54 }}>Pack</th>
                <th>SKU Code</th>
                <th>Product Name</th>
                <th>Qty to Pack</th>
                <th>Orders</th>
                <th>Stock Remaining</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    No units were deducted in this batch (all items failed validation or had unknown SKUs).
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isDone = !!checkedIds[item.skuId];
                  return (
                    <tr key={item.skuId} className={isDone ? 'pick-row-done' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => toggleItem(item.skuId)}
                          style={{ width: 17, height: 17, accentColor: '#4f46e5', cursor: 'pointer' }}
                        />
                      </td>
                      <td style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 14 }}>
                        {item.skuCode}
                      </td>
                      <td style={{ fontWeight: 500 }}>{item.productName}</td>
                      <td>
                        <span className="qty-pill">{item.totalQuantityToPack}</span>
                      </td>
                      <td>{item.orderCount}</td>
                      <td>
                        <span style={{ fontWeight: 600, marginRight: 8 }}>{item.currentStockRemaining}</span>
                        {item.lowStock && <span className="badge badge-amber">Low Stock</span>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}