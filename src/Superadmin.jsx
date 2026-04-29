import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { LogOut, Menu, Users, Plus, Trash2, Copy, Search, Loader2, Settings, Globe } from "lucide-react";

// Variabel API Dinamis
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  .superadmin-root { display:flex; min-height:100vh; background:#F2F4F7; font-family:'DM Sans',sans-serif; }
  /* (CSS lainnya tidak diubah demi keringkasan blok jawaban) ... */
  .sidebar { width:240px; background:#111; color:#fff; display:flex; flex-direction:column; flex-shrink:0; position:fixed; top:0; left:0; bottom:0; z-index:100; transition:transform .25s ease; }
  .sidebar-brand { padding:24px 20px; border-bottom:1px solid #222; }
  .sidebar-logo { font-family:'Fraunces',serif; font-size:20px; color:#DEFF9A; letter-spacing:-.2px; }
  .sidebar-store { font-size:12px; color:#888; margin-top:6px; line-height:1.4; }
  .sidebar-nav { flex:1; padding:16px 12px; display:flex; flex-direction:column; gap:4px; }
  .nav-item { display:flex; align-items:center; gap:10px; padding:11px 14px; border-radius:10px; cursor:pointer; font-size:14px; font-weight:600; color:#666; border:none; background:none; width:100%; text-align:left; transition:color .15s, background .15s; font-family:'DM Sans',sans-serif; }
  .nav-item:hover { color:#ccc; background:#1a1a1a; } .nav-item.active { color:#DEFF9A; background:#1a1a1a; }
  .sidebar-bottom { padding:16px 12px; border-top:1px solid #1f1f1f; }
  .logout-btn { display:flex; align-items:center; gap:10px; padding:11px 14px; color:#ff6b6b; background:none; border:none; width:100%; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:600; cursor:pointer; border-radius:10px; transition:background .15s; }
  .logout-btn:hover { background:#1f1f1f; }
  .sidebar-overlay { display:none; position:fixed; inset:0; background:rgba(0,0,0,.5); z-index:99; }
  .main-area { flex:1; margin-left:240px; display:flex; flex-direction:column; min-height:100vh; overflow-x: hidden; }
  .topbar { background:white; border-bottom:1px solid #eee; padding:0 24px; height:60px; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; z-index:50; }
  .topbar-title { font-size:17px; font-weight:700; color:#111; } .topbar-subtitle { font-size:13px; color:#777; }
  .hamburger { display:none; background:none; border:none; cursor:pointer; color:#333; padding:4px; }
  .content { padding:28px 24px; flex:1; }
  .card { background:white; border-radius:16px; border:1px solid #eaecf0; overflow:hidden; box-shadow:0 1px 0 rgba(16,24,40,.02); }
  .card-header { padding:18px 20px; border-bottom:1px solid #f2f4f7; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
  .card-title { font-size:15px; font-weight:800; color:#111; display:flex; align-items:center; gap:8px; }
  .card-body { padding:20px; }
  .form-group { display:flex; flex-direction:column; gap:6px; margin-bottom:16px; }
  .form-label { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:800; color:#555; }
  .form-input { width:100%; padding:12px 14px; border:1.5px solid #e5e7eb; border-radius:10px; font-size:14px; font-family:'DM Sans',sans-serif; color:#111; background:#fafafa; outline:none; transition:border-color .2s, background .2s; }
  .form-input:focus { border-color:#111; background:white; }
  .btn-primary { padding:12px 18px; background:#111; color:white; border:none; border-radius:10px; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:7px; transition:background .2s; }
  .btn-primary:hover { background:#333; } .btn-primary:disabled { opacity:.6; cursor:not-allowed; }
  .btn-danger { padding:8px 12px; background:#fef2f2; color:#dc2626; border:none; border-radius:8px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:5px; transition:background .2s; }
  .btn-danger:hover { background:#fee2e2; }
  .btn-icon { padding:8px; background:#f5f5f5; color:#333; border:none; border-radius:8px; cursor:pointer; display:inline-flex; align-items:center; transition:background .2s; }
  .table-wrap { overflow-x:auto; -webkit-overflow-scrolling: touch; width: 100%; }
  table.data-table { width:100%; border-collapse:collapse; font-size:14px; min-width: 600px; }
  .data-table th { text-align:left; padding:11px 16px; font-size:11px; font-weight:800; letter-spacing:.8px; text-transform:uppercase; color:#888; background:#FAFAFA; border-bottom:1px solid #f0f0f0; white-space: nowrap; }
  .data-table td { padding:14px 16px; border-bottom:1px solid #f5f5f5; color:#333; vertical-align:middle; }
  .cell-name { font-weight:800; color:#111; font-size:14px; white-space: nowrap; }
  .empty-row td { text-align:center; padding:32px !important; color:#aaa; font-size:14px; }
  .spinner { animation:spin 1s linear infinite; }
  @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  .search-box { display:flex; align-items:center; gap:8px; padding:10px 12px; border:1.5px solid #e5e7eb; border-radius:10px; background:white; min-width:250px; }
  .search-box input { border:none; outline:none; width:100%; font-family:'DM Sans',sans-serif; font-size:14px; }
  .split { display:grid; grid-template-columns:1fr 2fr; gap:20px; align-items: start; }
  @media (max-width:1024px) { .split { grid-template-columns:1fr; } }
`;

export default function Superadmin() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const api = useMemo(() => axios.create({ baseURL: API_URL, headers: { "x-token": token } }), [token]);

  const [activeTab, setActiveTab] = useState("clients");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ username: "", password: "", slug: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoUrl, setLogoUrl] = useState("");
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  
  // STATE LOADING BARIS SPESIFIK:
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  useEffect(() => { if (!token || role !== "superadmin") navigate("/"); }, [token, role, navigate]);

  const fetchData = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const res = await api.get("/superadmin/users");
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      else Swal.fire({ icon: "error", title: "Oops...", text: err.response?.data?.detail || "Gagal memuat data." });
    } finally { setIsLoading(false); }
  };

  const fetchSettings = async () => {
    try { const res = await api.get("/admin/settings"); setLogoUrl(res.data.store_logo_url || ""); } catch (err) {}
  };

  useEffect(() => { if (token && role === "superadmin") { fetchData(); fetchSettings(); } }, [token, role]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post("/superadmin/users", form);
      await Swal.fire({ icon: "success", title: "Berhasil!", text: "Klien baru dibuat!", timer: 1500, showConfirmButton: false });
      setForm({ username: "", password: "", slug: "" });
      await fetchData();
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal membuat akun." }); } 
    finally { setIsSubmitting(false); }
  };

  // FUNGSI DELETE YANG SUDAH DIBERI LOADING ANIMASI
  const handleDelete = async (id) => {
    const result = await Swal.fire({ icon: "warning", title: "Hapus klien ini?", text: "Semua data permanen dihapus.", showCancelButton: true, confirmButtonText: "Ya, Hapus!", cancelButtonText: "Batal", confirmButtonColor: "#dc2626" });
    if (!result.isConfirmed) return;

    setActionLoadingId(id);
    try {
      await api.delete(`/superadmin/users/${id}`);
      await fetchData();
      Swal.fire({ icon: "success", title: "Dihapus!", text: "Klien berhasil dihapus.", timer: 1500, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal menghapus klien." }); } 
    finally { setActionLoadingId(null); }
  };

  const handleCopySlug = async (slug) => {
    try {
      const fullUrl = `${window.location.origin}/${slug}`;
      await navigator.clipboard.writeText(fullUrl);
      Swal.fire({ icon: "success", title: "Disalin", text: `Link ${fullUrl} disalin.`, toast: true, position: "top-end", timer: 2000, showConfirmButton: false });
    } catch { Swal.fire({ icon: "error", title: "Gagal", text: "Gagal menyalin link." }); }
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const formData = new FormData(); formData.append("file", file);
    setIsUploadingLogo(true);
    try {
      const res = await api.post("/admin/upload-image", formData, { headers: { "Content-Type": "multipart/form-data" } });
      const newUrl = res.data.url;
      const currentSettings = await api.get("/admin/settings");
      await api.patch("/admin/settings", { ...currentSettings.data, store_logo_url: newUrl });
      setLogoUrl(newUrl);
      Swal.fire({ icon: "success", title: "Logo Diperbarui", toast: true, position: "top-end", timer: 3000, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal upload logo." }); } 
    finally { setIsUploadingLogo(false); e.target.value = null; }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase(); if (!q) return users;
    return users.filter((u) => [u.username, u.slug].some((val) => String(val || "").toLowerCase().includes(q)));
  }, [users, search]);

  if (!token || role !== "superadmin") return null;

  return (
    <div className="superadmin-root">
      <style>{css}</style>
      {/* Sidebar UI (Sama seperti sebelumnya) */}
      <nav className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">SAAS Panel</div><div className="sidebar-store">Superadmin Dashboard</div>
        </div>
        <div className="sidebar-nav">
          <button className={`nav-item ${activeTab === "clients" ? "active" : ""}`} onClick={() => { setActiveTab("clients"); setSidebarOpen(false); }}><Users size={16} /> Manajemen Klien</button>
          <button className={`nav-item ${activeTab === "settings" ? "active" : ""}`} onClick={() => { setActiveTab("settings"); setSidebarOpen(false); }}><Settings size={16} /> Pengaturan Global</button>
        </div>
        <div className="sidebar-bottom"><button className="logout-btn" onClick={handleLogout}><LogOut size={16} /> Keluar</button></div>
      </nav>
      <div className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`} onClick={() => setSidebarOpen(false)} />
      
      <div className="main-area">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="hamburger" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
            <div><div className="topbar-title">{activeTab === "clients" ? "Manajemen Klien" : "Pengaturan Global"}</div><div className="topbar-subtitle">Kumo Tech Indonesia Master Control</div></div>
          </div>
        </header>

        <div className="content">
          {isLoading ? (<div className="card" style={{ padding: 28, textAlign: "center" }}><Loader2 size={28} className="spinner" /></div>) : null}

          {!isLoading && activeTab === "clients" && (
            <div className="split">
              <div className="card">
                <div className="card-header"><span className="card-title"><Plus size={16} /> Tambah Klien (Tenant)</span></div>
                <form className="card-body" onSubmit={handleCreate}>
                  <div className="form-group"><label className="form-label">Username Klien</label><input className="form-input" type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Password Klien</label><input className="form-input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
                  <div className="form-group">
                    <label className="form-label">Slug URL Publik</label>
                    <input className="form-input" type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} required />
                    <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>URL akan menjadi: kumo.com/{form.slug || "slug"}</div>
                  </div>
                  <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={isSubmitting}>{isSubmitting ? <><Loader2 size={16} className="spinner" /> Memproses...</> : "Buat Akun Klien"}</button>
                </form>
              </div>

              <div className="card">
                <div className="card-header">
                  <span className="card-title"><Users size={16} /> Daftar Akun Klien</span>
                  <div className="search-box"><Search size={14} color="#888" /><input type="text" placeholder="Cari klien..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Username</th><th>Slug URL Publik</th><th style={{ textAlign: "right" }}>Aksi</th></tr></thead>
                    <tbody>
                      {filteredUsers.length === 0 ? (<tr className="empty-row"><td colSpan="3">Klien tidak ditemukan</td></tr>) : (
                        filteredUsers.map((u) => (
                          <tr key={u.id}>
                            <td className="cell-name">{u.username}</td>
                            <td>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f5f5f5", padding: "4px 8px", borderRadius: 6, fontSize: 13, color: "#555" }}>
                                /{u.slug}
                                <button type="button" className="btn-icon" style={{ padding: 4, background: "transparent" }} onClick={() => handleCopySlug(u.slug)} title="Copy Public Link"><Copy size={14} /></button>
                              </div>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              {/* Animasi Loading Hapus User */}
                              <button type="button" className="btn-danger" onClick={() => handleDelete(u.id)} disabled={actionLoadingId === u.id}>
                                {actionLoadingId === u.id ? <Loader2 size={14} className="spinner" /> : <Trash2 size={14} />} Hapus
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {!isLoading && activeTab === "settings" && (
            <div className="card" style={{ maxWidth: 600 }}>
              <div className="card-header"><span className="card-title"><Globe size={16} /> Pengaturan Logo Login</span></div>
              <div className="card-body">
                <div className="form-group"><label className="form-label">Upload Logo Global</label>
                  <div style={{ position: "relative" }}>
                    <input className="form-input" type="file" accept="image/*" onChange={handleLogoChange} disabled={isUploadingLogo} />
                    {isUploadingLogo && (<div style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", color: "#888" }}><Loader2 size={18} className="spinner" /></div>)}
                  </div>
                  {logoUrl && !isUploadingLogo && (
                    <div style={{ marginTop: 12 }}><p style={{ fontSize: 12, color: "#666", marginBottom: 6 }}>Preview:</p><img src={logoUrl.startsWith("http") ? logoUrl : `${API_URL}${logoUrl}`} alt="Preview" style={{ width: "100px", height: "100px", objectFit: "cover", borderRadius: "16px", border: "1px solid #ddd", background: "#111", padding: "8px" }} /></div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}