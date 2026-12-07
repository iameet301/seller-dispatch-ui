import { useEffect, useRef, useState } from 'react';
import { UploadCloud, ShieldCheck, AlertTriangle, CheckCircle2, Printer, X } from 'lucide-react';
import api, { getApiError } from '../api/client';
import DashboardCharts from '../components/DashboardCharts';
import { downloadThermalPdf } from '../utils/downloadThermalPdf';

const STATUS_BADGE = {
  COMPLETED: 'badge badge-green',
  PARTIAL_FAILURE: 'badge badge-amber',
  FAILED: 'badge badge-red',
  PROCESSING: 'badge badge-indigo',
};

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [marketplace, setMarketplace] = useState('AUTO');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [downloadingBatchId, setDownloadingBatchId] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);

  const loadDashboard = async () => {
    try {
      const [analyticsRes, batchesRes] = await Promise.all([
        api.get('/inventory/analytics'),
        api.get('/batches?page=0&size=6'),
      ]);
      setAnalytics(analyticsRes.data);
      setBatches(batchesRes.data?.content || []);
    } catch (err) {
      setError(getApiError(err, 'Failed to load dashboard data. Is Spring Boot running on port 8080?'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleFileUpload = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only .pdf shipping label files are supported.');
      return;
    }

    setError('');
    setUploadResult(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (marketplace !== 'AUTO') {
        formData.append('marketplace', marketplace);
      }

      const { data } = await api.post('/batches/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadResult(data);
      await loadDashboard();
    } catch (err) {
      setError(getApiError(err, 'PDF upload failed'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadThermal = async (batchId, fileName) => {
    setError('');
    setDownloadingBatchId(batchId);
    try {
      await downloadThermalPdf(batchId, fileName);
    } catch (err) {
      setError(err.message || 'Failed to download 4x6 thermal label PDF.');
    } finally {
      setDownloadingBatchId(null);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileUpload(file);
  };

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

      {/* 4 Top KPI Cards */}
      <section className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Orders Parsed</div>
          <div className="kpi-value">{loading ? '—' : analytics?.totalOrdersParsed ?? 0}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Units Deducted</div>
          <div className="kpi-value">{loading ? '—' : analytics?.totalUnitsDeducted ?? 0}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Low Stock Alerts</div>
          <div className={`kpi-value ${(analytics?.lowStockSkuCount || 0) > 0 ? 'alert' : ''}`}>
            {loading ? '—' : analytics?.lowStockSkuCount ?? 0}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Active SKUs</div>
          <div className="kpi-value">{loading ? '—' : analytics?.activeSkuCount ?? 0}</div>
        </div>
      </section>

      {/* Visual Analytics Charts */}
      {!loading && <DashboardCharts analytics={analytics} />}

      {/* Center Drag & Drop PDF Uploader */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 16 }}>Upload Meesho or Flipkart Label PDF</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Auto-extracts SKUs, deducts inventory atomically, and blocks duplicate uploads.
            </p>
          </div>

          <div className="pill-group">
            {['AUTO', 'MEESHO', 'FLIPKART'].map((mp) => (
              <button
                key={mp}
                type="button"
                className={`pill-btn ${marketplace === mp ? 'active' : ''}`}
                onClick={() => setMarketplace(mp)}
              >
                {mp === 'AUTO' ? 'Auto-Detect' : mp}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <div className="dropzone-icon"><UploadCloud size={24} /></div>
          <div style={{ fontWeight: 600, fontSize: 15 }}>
            {uploading ? 'Parsing PDF & updating stock ledger...' : 'Drag & drop your shipping label PDF here'}
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '6px 0 14px' }}>
            Supports multi-page Meesho and Flipkart PDFs up to 10 MB
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
          <button
            type="button"
            className="btn-primary"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? 'Processing...' : 'Browse Label PDF'}
          </button>

          <div>
            <span className="sha-badge">
              <ShieldCheck size={14} color="#047857" /> SHA-256 Duplicate Protection Enabled
            </span>
          </div>
        </div>

        {/* Instant Upload Feedback Card */}
        {uploadResult && (
          <div
            className={`banner ${uploadResult.status === 'COMPLETED' ? 'banner-success' : 'banner-warn'}`}
            style={{ marginTop: 16, flexDirection: 'column', alignItems: 'stretch' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <CheckCircle2 size={18} />
                <span>
                  Batch #{uploadResult.batchId} ({uploadResult.marketplace}) — {uploadResult.status} •{' '}
                  {uploadResult.totalUnitsDeducted} units deducted across {uploadResult.totalPages} pages
                </span>
              </div>

              <div className="action-row">
                <button
                  type="button"
                  className="btn-sm btn-sm-indigo"
                  disabled={downloadingBatchId === uploadResult.batchId}
                  onClick={() => handleDownloadThermal(uploadResult.batchId, uploadResult.fileName)}
                >
                  <Printer size={14} />
                  {downloadingBatchId === uploadResult.batchId ? 'Exporting...' : 'Download 4×6 Labels'}
                </button>
                <button onClick={() => setUploadResult(null)} style={{ background: 'none', border: 'none', color: 'inherit' }}>
                  <X size={16} />
                </button>
              </div>
            </div>

            {uploadResult.lowStockAlerts?.length > 0 && (
              <div style={{ fontSize: 13 }}>
                <strong>Low Stock Triggered:</strong> {uploadResult.lowStockAlerts.join(', ')}
              </div>
            )}

            {uploadResult.issues?.length > 0 && (
              <ul style={{ marginLeft: 18, fontSize: 13 }}>
                {uploadResult.issues.map((issue, idx) => <li key={idx}>{issue}</li>)}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Bottom Recent Batches Table */}
      <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 16 }}>Recent Upload Batches</h3>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Total Batches: {analytics?.totalBatchesUploaded ?? batches.length}
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>PDF File</th>
                <th>Marketplace</th>
                <th>Pages / Orders</th>
                <th>Units Deducted</th>
                <th>Status</th>
                <th>Uploaded</th>
                <th>Thermal Export</th>
              </tr>
            </thead>
            <tbody>
              {batches.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    No label batches uploaded yet. Drop a Meesho or Flipkart PDF above to get started.
                  </td>
                </tr>
              ) : (
                batches.map((b) => (
                  <tr key={b.batchId}>
                    <td style={{ fontWeight: 600 }}>#{b.batchId}</td>
                    <td>{b.fileName}</td>
                    <td><span className="badge badge-indigo">{b.marketplace}</span></td>
                    <td>{b.totalPages} pages / {b.totalOrdersParsed} orders</td>
                    <td style={{ fontWeight: 600 }}>{b.totalUnitsDeducted}</td>
                    <td><span className={STATUS_BADGE[b.status] || 'badge'}>{b.status}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {b.uploadedAt ? new Date(b.uploadedAt).toLocaleString() : '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-sm btn-sm-indigo"
                        disabled={downloadingBatchId === b.batchId}
                        onClick={() => handleDownloadThermal(b.batchId, b.fileName)}
                      >
                        <Printer size={13} />
                        {downloadingBatchId === b.batchId ? 'Exporting...' : '4×6 Labels'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}