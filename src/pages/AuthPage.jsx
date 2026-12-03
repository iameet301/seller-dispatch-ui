import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../api/client';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('meet@store.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(businessName.trim(), email.trim(), password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(getApiError(err, 'Authentication failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div className="brand-icon"><Layers size={18} /></div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Seller Dispatch Engine</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Meesho & Flipkart Inventory Automation</div>
          </div>
        </div>

        <h2 style={{ fontSize: 22, marginBottom: 6 }}>
          {mode === 'login' ? 'Sign in to your store' : 'Create your seller account'}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
          {mode === 'login'
            ? 'Upload label PDFs, deduct stock, and print pick-lists in seconds.'
            : 'Start tracking Meesho & Flipkart dispatches with SHA-256 protection.'}
        </p>

        {error && (
          <div className="banner banner-error" style={{ marginBottom: 16 }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label>Business / Store Name</label>
              <input
                className="input"
                type="text"
                required
                placeholder="e.g. Meet Apparel Store"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input
              className="input"
              type="email"
              required
              placeholder="seller@store.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              className="input"
              type="password"
              required
              minLength={6}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: 4 }}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
          {mode === 'login' ? "New seller? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            style={{ background: 'none', border: 'none', color: 'var(--indigo)', fontWeight: 600 }}
          >
            {mode === 'login' ? 'Create an account' : 'Sign in instead'}
          </button>
        </div>
      </div>
    </div>
  );
}