import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { User, Lock, ArrowRight, Loader2 } from 'lucide-react';

// Variabel API Dinamis: Akan pakai URL Hosting jika disetting, jika tidak kembali ke localhost
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .login-root { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #0d0d0d; font-family: 'DM Sans', sans-serif; padding: 24px; position: relative; overflow: hidden; }
  .login-root::before { content: ''; position: absolute; top: -200px; left: 50%; transform: translateX(-50%); width: 600px; height: 400px; background: radial-gradient(ellipse, #DEFF9A18, transparent 65%); pointer-events: none; }
  .login-card { width: 100%; max-width: 400px; background: #161616; border: 1px solid #2a2a2a; border-radius: 20px; padding: 40px 32px; position: relative; z-index: 1; }
  .login-brand { text-align: center; margin-bottom: 36px; }
  .login-logo { width: 48px; height: 48px; background: #DEFF9A; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; overflow: hidden; }
  .login-title { font-family: 'Fraunces', serif; font-size: 24px; color: #ffffff; margin-bottom: 6px; letter-spacing: -0.3px; }
  .login-subtitle { font-size: 13px; color: #666; }
  .login-field { position: relative; margin-bottom: 14px; }
  .login-field input { width: 100%; padding: 14px 14px 14px 46px; background: #1f1f1f; border: 1.5px solid #2a2a2a; border-radius: 12px; font-size: 15px; font-family: 'DM Sans', sans-serif; color: #fff; outline: none; transition: border-color 0.2s, background 0.2s; }
  .login-field input::placeholder { color: #555; }
  .login-field input:focus { border-color: #DEFF9A; background: #222; }
  .login-field-icon { position: absolute; left: 15px; top: 50%; transform: translateY(-50%); color: #444; transition: color 0.2s; pointer-events: none; }
  .login-field:focus-within .login-field-icon { color: #DEFF9A; }
  .login-btn { width: 100%; padding: 15px; background: #DEFF9A; color: #111; border: none; border-radius: 12px; font-family: 'DM Sans', sans-serif; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; transition: background 0.2s, transform 0.1s; }
  .login-btn:hover { background: #cbf07a; }
  .login-btn:active { transform: scale(0.99); }
  .login-btn:disabled { background: #333; color: #666; cursor: not-allowed; transform: none; }
  .login-footer { text-align: center; margin-top: 28px; font-size: 11px; color: #3a3a3a; letter-spacing: 0.5px; }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [globalLogo, setGlobalLogo] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_URL}/public/global-logo`)
      .then(res => {
        if (res.data.logo_url) setGlobalLogo(res.data.logo_url);
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API_URL}/login`, { username, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      navigate(res.data.role === 'superadmin' ? '/superadmin' : '/admin');
    } catch {
      setError('Username atau password salah.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-root">
      <style>{css}</style>
      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo" style={{ padding: globalLogo ? '0' : '12px' }}>
            {globalLogo ? (
              <img 
                src={globalLogo.startsWith('http') ? globalLogo : `${API_URL}${globalLogo}`} 
                alt="Brand Logo" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L4 6v6c0 5.5 3.8 10.7 8 12 4.2-1.3 8-6.5 8-12V6L12 2z" fill="#111" />
              </svg>
            )}
          </div>
          <h1 className="login-title">Kumo Tech</h1>
          <p className="login-subtitle">Masuk ke panel manajemen Anda</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="login-field">
            <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required autoComplete="username" />
            <span className="login-field-icon"><User size={16} /></span>
          </div>

          <div className="login-field">
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
            <span className="login-field-icon"><Lock size={16} /></span>
          </div>

          {error && <p style={{ fontSize: '13px', color: '#ff6b6b', marginTop: '4px', marginBottom: '8px', textAlign: 'center' }}>{error}</p>}

          <button type="submit" className="login-btn" disabled={isLoading}>
            {isLoading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Memverifikasi...</> : <>Masuk <ArrowRight size={16} /></>}
          </button>
        </form>
        <p className="login-footer">KUMO TECH INDONESIA &copy; {new Date().getFullYear()}</p>
      </div>
    </div>
  );
}