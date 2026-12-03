import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  PackagePlus,
  RotateCcw,
  Pencil,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';
import api, { getApiError } from '../api/client';

export default function InventoryPage() {
  const [skus, setSkus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState('ALL'); // ALL | LOW
  const [search, setSearch] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Create / Edit SKU modal
  const [skuModal, setSkuModal] = useState(null); // { mode: 'create' | 'edit', sku?: obj }
  const [skuForm, setSkuForm] = useState({
    skuCode: '',
    productName: '',
    initialStock: 10,
    lowStockThreshold: 5,
  });

  // Restock / Return modal
  const [adjustModal, setAdjustModal] = useState(null); // { type: 'restock' | 'return', sku: obj }
  const [adjustForm, setAdjustForm] = useState({
    quantity: 1,
    referenceOrderId: '',
    notes: '',
  });

  // Soft-delete confirm modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadSkus = async (mode = filterMode) => {
    setLoading(true);
    try {
      const endpoint =
        mode === 'LOW' ? '/inventory/low-stock?page=0&size=100' : '/skus?page=0&size=100';
      const { data } = await api.get(endpoint);
      setSkus(data?.content || []);
    } catch (err) {
      setError(getApiError(err, 'Failed to load SKUs'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkus(filterMode);
  }, [filterMode]);

  const openCreateModal = () => {
    setSkuForm({ skuCode: '', productName: '', initialStock: 10, lowStockThreshold: 5 });
    setSkuModal({ mode: 'create' });
  };

  const openEditModal = (sku) => {
    setSkuForm({
      skuCode: sku.skuCode,
      productName: sku.productName,
      initialStock: sku.currentStock,
      lowStockThreshold: sku.lowStockThreshold,
    });
    setSkuModal({ mode: 'edit', sku });
  };

  const openAdjustModal = (type, sku) => {
    setAdjustForm({
      quantity: type === 'restock' ? 10 : 1,
      referenceOrderId: '',
      notes: '',
    });
    setAdjustModal({ type, sku });
  };

  const handleSaveSku = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (skuModal.mode === 'create') {
        await api.post('/skus', {
          skuCode: skuForm.skuCode.trim().toUpperCase(),
          productName: skuForm.productName.trim(),
          initialStock: Number(skuForm.initialStock),
          lowStockThreshold: Number(skuForm.lowStockThreshold),
        });
        setSuccess(`Created SKU ${skuForm.skuCode.trim().toUpperCase()} with opening stock.`);
      } else {
        await api.put(`/skus/${skuModal.sku.id}`, {
          productName: skuForm.productName.trim(),
          lowStockThreshold: Number(skuForm.lowStockThreshold),
        });
        setSuccess(`Updated ${skuModal.sku.skuCode}.`);
      }
      setSkuModal(null);
      await loadSkus();
    } catch (err) {
      setError(getApiError(err, 'Failed to save SKU'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStockAdjustment = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { type, sku } = adjustModal;
      const endpoint = `/inventory/skus/${sku.id}/${type}`;
      const { data } = await api.post(endpoint, {
        quantity: Number(adjustForm.quantity),
        referenceOrderId: adjustForm.referenceOrderId.trim() || null,
        notes: adjustForm.notes.trim() || null,
      });
      setSuccess(
        `${type === 'restock' ? 'Restocked' : 'Recorded return for'} ${sku.skuCode} (+${data.quantityChange}). New balance: ${data.balanceAfter}.`
      );
      setAdjustModal(null);
      await loadSkus();
    } catch (err) {
      setError(getApiError(err, 'Failed to update stock'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setError('');
    setSubmitting(true);
    try {
      await api.delete(`/skus/${deleteTarget.id}`);
      setSuccess(`Archived SKU ${deleteTarget.skuCode} (historical ledger preserved).`);
      setDeleteTarget(null);
      await loadSkus();
    } catch (err) {
      setError(getApiError(err, 'Failed to archive SKU'));
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSkus = skus.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.skuCode.toLowerCase().includes(q) ||
      s.productName.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {error && (
        <div className="banner banner-error">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} style={{ background: 'none', border: 'none', color: 'inherit' }}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="banner banner-success">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={18} />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess('')} style={{ background: 'none', border: 'none', color: 'inherit' }}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)' }} className="toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', flex: 1 }}>
            <div className="search-box">
              <Search size={15} />
              <input
                className="input"
                placeholder="Search SKU code or product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="pill-group">
              <button
                type="button"
                className={`pill-btn ${filterMode === 'ALL' ? 'active' : ''}`}
                onClick={() => setFilterMode('ALL')}
              >
                All Active
              </button>
              <button
                type="button"
                className={`pill-btn ${filterMode === 'LOW' ? 'active' : ''}`}
                onClick={() => setFilterMode('LOW')}
              >
                Low Stock Only
              </button>
            </div>
          </div>

          <button type="button" className="btn-primary" onClick={openCreateModal}>
            <Plus size={16} /> Add SKU
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>SKU Code</th>
                <th>Product Name</th>
                <th>Current Stock</th>
                <th>Low-Stock Threshold</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    Loading inventory...
                  </td>
                </tr>
              ) : filteredSkus.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    {filterMode === 'LOW'
                      ? 'Great news — no SKUs are currently below their low-stock threshold.'
                      : 'No active SKUs found. Click "+ Add SKU" to add your first product.'}
                  </td>
                </tr>
              ) : (
                filteredSkus.map((sku) => (
                  <tr key={sku.id}>
                    <td style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 13 }}>{sku.skuCode}</td>
                    <td>{sku.productName}</td>
                    <td style={{ fontWeight: 700, color: sku.lowStock ? 'var(--amber-text)' : 'var(--text-main)' }}>
                      {sku.currentStock}
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{sku.lowStockThreshold}</td>
                    <td>
                      <span className={sku.lowStock ? 'badge badge-amber' : 'badge badge-green'}>
                        {sku.lowStock ? 'Low Stock' : 'Healthy'}
                      </span>
                    </td>
                    <td>
                      <div className="action-row">
                        <button
                          type="button"
                          className="btn-sm btn-sm-green"
                          onClick={() => openAdjustModal('restock', sku)}
                        >
                          <PackagePlus size={13} /> Restock
                        </button>
                        <button
                          type="button"
                          className="btn-sm btn-sm-indigo"
                          onClick={() => openAdjustModal('return', sku)}
                        >
                          <RotateCcw size={13} /> Return
                        </button>
                        <button
                          type="button"
                          className="btn-sm"
                          onClick={() => openEditModal(sku)}
                          title="Edit SKU"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-sm btn-sm-danger"
                          onClick={() => setDeleteTarget(sku)}
                          title="Archive SKU"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit SKU Modal */}
      {skuModal && (
        <div className="modal-backdrop" onClick={() => !submitting && setSkuModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{skuModal.mode === 'create' ? 'Add New SKU' : `Edit ${skuModal.sku.skuCode}`}</h3>
              <button onClick={() => setSkuModal(null)} style={{ background: 'none', border: 'none' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSku}>
              {skuModal.mode === 'create' && (
                <div className="form-group">
                  <label>SKU Code (matches your Meesho/Flipkart labels)</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g. RED-KURTI-M"
                    value={skuForm.skuCode}
                    onChange={(e) => setSkuForm({ ...skuForm, skuCode: e.target.value })}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Product Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Women's Red Cotton Kurti (M)"
                  value={skuForm.productName}
                  onChange={(e) => setSkuForm({ ...skuForm, productName: e.target.value })}
                />
              </div>

              {skuModal.mode === 'create' && (
                <div className="form-group">
                  <label>Opening Stock</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    required
                    value={skuForm.initialStock}
                    onChange={(e) => setSkuForm({ ...skuForm, initialStock: e.target.value })}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Low-Stock Alert Threshold</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  required
                  value={skuForm.lowStockThreshold}
                  onChange={(e) => setSkuForm({ ...skuForm, lowStockThreshold: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setSkuModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : skuModal.mode === 'create' ? 'Create SKU' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restock / Return Modal */}
      {adjustModal && (
        <div className="modal-backdrop" onClick={() => !submitting && setAdjustModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {adjustModal.type === 'restock' ? 'Restock Inventory' : 'Record Customer / RTO Return'}
              </h3>
              <button onClick={() => setAdjustModal(null)} style={{ background: 'none', border: 'none' }}>
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
              SKU: <strong>{adjustModal.sku.skuCode}</strong> • Current Balance:{' '}
              <strong>{adjustModal.sku.currentStock}</strong>
            </p>

            <form onSubmit={handleStockAdjustment}>
              <div className="form-group">
                <label>Quantity to Add</label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  required
                  value={adjustForm.quantity}
                  onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })}
                />
              </div>

              {adjustModal.type === 'return' && (
                <div className="form-group">
                  <label>Reference Order ID (optional)</label>
                  <input
                    className="input"
                    placeholder="e.g. 210934877290_1"
                    value={adjustForm.referenceOrderId}
                    onChange={(e) => setAdjustForm({ ...adjustForm, referenceOrderId: e.target.value })}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Notes (optional)</label>
                <input
                  className="input"
                  placeholder={
                    adjustModal.type === 'restock'
                      ? 'e.g. Fresh supplier shipment'
                      : 'e.g. RTO parcel received intact'
                  }
                  value={adjustForm.notes}
                  onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setAdjustModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting
                    ? 'Updating...'
                    : adjustModal.type === 'restock'
                      ? 'Add Restock'
                      : 'Record Return'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Soft-Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop" onClick={() => !submitting && setDeleteTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Archive SKU {deleteTarget.skuCode}?</h3>
              <button onClick={() => setDeleteTarget(null)} style={{ background: 'none', border: 'none' }}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              This hides <strong>{deleteTarget.productName}</strong> from active dispatch batches while preserving all
              past audit entries in your Stock Ledger.
            </p>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" disabled={submitting} onClick={handleConfirmDelete}>
                {submitting ? 'Archiving...' : 'Archive SKU'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}