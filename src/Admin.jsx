import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import {
  LogOut, Menu, Package, Plus, Trash2, Edit3, Save, User, Lock,
  Store, Phone, MapPin, FileText, CheckCircle, Clock, XCircle,
  Loader2, Palette, Check, X, Image as ImageIcon,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAY_LABELS = { mon: "Senin", tue: "Selasa", wed: "Rabu", thu: "Kamis", fri: "Jumat", sat: "Sabtu", sun: "Minggu" };
const DEFAULT_WORKING_HOURS = {
  mon: { enabled: true, start: "09:00", end: "17:00" }, tue: { enabled: true, start: "09:00", end: "17:00" }, wed: { enabled: true, start: "09:00", end: "17:00" },
  thu: { enabled: true, start: "09:00", end: "17:00" }, fri: { enabled: true, start: "09:00", end: "17:00" }, sat: { enabled: true, start: "09:00", end: "15:00" },
  sun: { enabled: false, start: "09:00", end: "17:00" },
};

const normalizeWorkingHours = (workingHours) => {
  const base = JSON.parse(JSON.stringify(DEFAULT_WORKING_HOURS));
  if (!workingHours || typeof workingHours !== "object") return base;
  DAY_KEYS.forEach((day) => {
    const current = workingHours[day] || {};
    base[day] = {
      enabled: typeof current.enabled === "boolean" ? current.enabled : base[day].enabled,
      start: typeof current.start === "string" ? current.start.slice(0, 5) || base[day].start : base[day].start,
      end: typeof current.end === "string" ? current.end.slice(0, 5) || base[day].end : base[day].end,
    };
  });
  return base;
};

const formatCurrency = (value) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value || 0));
const emptyPackage = { name: "", description: "", price: 0, duration_minutes: 60, is_active: true, image_url: "", sort_order: 0 };

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  .admin-root { display:flex; min-height:100vh; background:#F2F4F7; font-family:'DM Sans',sans-serif; }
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
  .card-header { padding:18px 20px; border-bottom:1px solid #f2f4f7; display:flex; align-items:center; justify-content:space-between; gap:12px; }
  .card-title { font-size:15px; font-weight:800; color:#111; display:flex; align-items:center; gap:8px; }
  .card-body { padding:20px; }
  .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  .form-group { display:flex; flex-direction:column; gap:6px; margin-bottom:16px; }
  .form-label { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:800; color:#555; }
  .form-input { width:100%; padding:12px 14px; border:1.5px solid #e5e7eb; border-radius:10px; font-size:14px; font-family:'DM Sans',sans-serif; color:#111; background:#fafafa; outline:none; transition:border-color .2s, background .2s; }
  .form-input:focus { border-color:#111; background:white; } textarea.form-input { min-height:96px; resize:vertical; }
  .btn-row { display:flex; gap:10px; flex-wrap:wrap; margin-top:6px; }
  .btn-primary { padding:12px 18px; background:#111; color:white; border:none; border-radius:10px; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:7px; transition:background .2s; }
  .btn-primary:hover { background:#333; } .btn-primary:disabled { opacity:.6; cursor:not-allowed; }
  .btn-secondary { padding:12px 18px; background:white; color:#111; border:1.5px solid #e5e7eb; border-radius:10px; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:7px; transition:background .2s, border-color .2s; }
  .btn-secondary:hover { background:#fafafa; border-color:#d1d5db; }
  .btn-danger { padding:12px 18px; background:#fff; color:#dc2626; border:1.5px solid #dc2626; border-radius:10px; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:7px; transition:background .2s, color .2s; }
  .btn-danger:hover { background:#dc2626; color:white; }
  .table-wrap { overflow-x:auto; -webkit-overflow-scrolling: touch; width: 100%; }
  table.data-table { width:100%; border-collapse:collapse; font-size:14px; min-width: 800px; }
  .data-table th { text-align:left; padding:11px 16px; font-size:11px; font-weight:800; letter-spacing:.8px; text-transform:uppercase; color:#888; background:#FAFAFA; border-bottom:1px solid #f0f0f0; white-space: nowrap; }
  .data-table td { padding:14px 16px; border-bottom:1px solid #f5f5f5; color:#333; vertical-align:middle; }
  .data-table tr:last-child td { border-bottom:none; } .data-table tr:hover td { background:#FAFBFC; }
  .cell-name { font-weight:800; color:#111; font-size:14px; white-space: nowrap; } 
  .cell-sub { font-size:12px; color:#888; margin-top:4px; line-height:1.45; max-width: 200px; white-space: normal; }
  .status-badge { display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:800; white-space: nowrap;}
  .status-badge.ok { background:#D1FAE5; color:#065F46; } .status-badge.pending { background:#FEF3C7; color:#92400E; } .status-badge.reject { background:#FEE2E2; color:#991B1B; }
  .empty-row td { text-align:center; padding:32px !important; color:#aaa; font-size:14px; }
  .theme-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; }
  .theme-card { border:1.5px solid #e5e7eb; border-radius:14px; padding:14px; background:white; cursor:pointer; text-align:left; transition:transform .15s, border-color .15s, box-shadow .15s; }
  .theme-card:hover { transform:translateY(-1px); box-shadow:0 8px 20px rgba(0,0,0,.04); }
  .theme-card.active { border-color:#111; box-shadow:0 10px 24px rgba(17,17,17,.08); }
  .theme-pills { display:flex; gap:8px; margin-bottom:10px; }
  .theme-pill { width:18px; height:18px; border-radius:999px; border:1px solid rgba(0,0,0,.08); }
  .inline-note { display:flex; align-items:flex-start; gap:10px; background:#fff8e1; color:#8a5b00; border:1px solid #ffe08a; border-radius:14px; padding:14px 16px; font-size:13px; line-height:1.5; margin-bottom:20px; }
  .spinner { animation:spin 1s linear infinite; }
  @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  .split { display:grid; grid-template-columns:1.1fr .9fr; gap:20px; }
  .packages-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; }
  .pkg-card { border:1.5px solid #e5e7eb; border-radius:16px; background:white; padding:14px; }
  .pkg-head { display:flex; justify-content:space-between; gap:10px; align-items:flex-start; margin-bottom:10px; }
  .pkg-name { font-weight:800; color:#111; font-size:15px; }
  .pkg-meta { font-size:12px; color:#777; margin-top:4px; line-height:1.5; }
  .pkg-thumb { width:100%; height:120px; border-radius:12px; object-fit:cover; background:#f4f4f4; margin-bottom:12px; }
  .pkg-price { font-weight:800; color:#111; }
  .pkg-actions { display:flex; gap:8px; flex-wrap:wrap; margin-top:12px; }
  .mini-btn { border:none; background:#f5f5f5; color:#111; border-radius:10px; padding:8px 10px; font-weight:700; cursor:pointer; }
  .mini-btn.danger { color:#dc2626; background:#fef2f2; }
  .mini-btn:hover { opacity:.92; }
  .check-grid { display:grid; grid-template-columns: 100px 84px 1fr 1fr; gap:8px; align-items:center; padding:10px 12px; border:1px solid #eaecf0; border-radius:12px; background:#fafafa; }
  .checkbox-wrap { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:800; color:#333; }
  @media (max-width:1024px) { .grid-2,.split,.theme-grid { grid-template-columns:1fr; } }
  @media (max-width:768px) { .sidebar { transform:translateX(-100%); } .sidebar.open { transform:translateX(0); } .sidebar-overlay.open { display:block; } .main-area { margin-left:0; } .hamburger { display:flex; } .content { padding:20px 16px; } .topbar { padding:0 16px; } .check-grid { grid-template-columns:1fr; } }
`;

const tabLabels = { packages: "Paket Jasa", requests: "Permintaan Booking", settings: "Pengaturan" };
const THEME_PRESETS = [
  { name: "Midnight", primary: "#111111", accent: "#DEFF9A", background: "#F7F5F0", surface: "#FFFFFF", text: "#111111" },
  { name: "Forest", primary: "#12372A", accent: "#A3D977", background: "#F4F8F1", surface: "#FFFFFF", text: "#102018" },
  { name: "Ocean", primary: "#0F172A", accent: "#7DD3FC", background: "#EFF6FF", surface: "#FFFFFF", text: "#0F172A" },
  { name: "Sand", primary: "#3F3F46", accent: "#FBBF24", background: "#FAF7F0", surface: "#FFFFFF", text: "#1F2937" },
];

export default function Admin() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const api = useMemo(() => axios.create({ baseURL: API_URL, headers: { "x-token": token } }), [token]);

  const [activeTab, setActiveTab] = useState("packages");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [packages, setPackages] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingPackage, setIsSavingPackage] = useState(false);
  const [isSavingAccount, setIsSavingAccount] = useState(false);
  const [isSavingSetting, setIsSavingSetting] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingPackageImage, setIsUploadingPackageImage] = useState(false);
  
  // STATE BARU: Melacak Baris / ID Aksi (Agar animasi loading spesifik ke tombol terkait)
  const [rowActionId, setRowActionId] = useState(null);

  const [editingPackageId, setEditingPackageId] = useState(null);
  const [packageForm, setPackageForm] = useState(emptyPackage);
  const [accountSettings, setAccountSettings] = useState({ username: "", password: "" });
  const [storeSettings, setStoreSettings] = useState({
    store_name: "", wa_number: "", store_description: "", store_address: "",
    store_logo_url: "", theme_primary: "#111111", theme_accent: "#DEFF9A",
    theme_background: "#F7F5F0", theme_surface: "#FFFFFF", theme_text: "#111111",
    working_hours: JSON.parse(JSON.stringify(DEFAULT_WORKING_HOURS)),
  });

  useEffect(() => { if (!token || role !== "admin") navigate("/"); }, [token, role, navigate]);

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  const fetchData = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const [resPackages, resRequests, resSettings] = await Promise.all([
        api.get("/admin/packages"), api.get("/admin/booking-requests"), api.get("/admin/settings")
      ]);
      setPackages(Array.isArray(resPackages.data) ? resPackages.data : []);
      setRequests(Array.isArray(resRequests.data) ? resRequests.data : []);
      if (resSettings.data) {
        setStoreSettings({
          ...resSettings.data,
          theme_primary: resSettings.data.theme_primary || "#111111", theme_accent: resSettings.data.theme_accent || "#DEFF9A",
          theme_background: resSettings.data.theme_background || "#F7F5F0", theme_surface: resSettings.data.theme_surface || "#FFFFFF",
          theme_text: resSettings.data.theme_text || "#111111", working_hours: normalizeWorkingHours(resSettings.data.working_hours),
        });
        setAccountSettings({ username: resSettings.data.username || "", password: "" });
      }
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      else Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal memuat data admin." });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRequestsSilently = async () => {
    if (!token) return;
    try {
      const resRequests = await api.get("/admin/booking-requests");
      setRequests(Array.isArray(resRequests.data) ? resRequests.data : []);
    } catch (err) { }
  };

  useEffect(() => { fetchData(); }, [token]);

  useEffect(() => {
    let interval;
    if (activeTab === "requests") interval = setInterval(() => { fetchRequestsSilently(); }, 5000);
    return () => { if (interval) clearInterval(interval); };
  }, [activeTab, token]);

  const updateWorkingHour = (day, field, value) => {
    setStoreSettings((prev) => {
      const workingHours = normalizeWorkingHours(prev.working_hours);
      return { ...prev, working_hours: { ...workingHours, [day]: { ...workingHours[day], [field]: field === "enabled" ? Boolean(value) : value } } };
    });
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    setIsSavingPackage(true);
    try {
      if (editingPackageId) await api.patch(`/admin/packages/${editingPackageId}`, packageForm);
      else await api.post("/admin/packages", packageForm);
      setPackageForm(emptyPackage); setEditingPackageId(null); await fetchData();
      Swal.fire({ icon: "success", title: "Berhasil", text: editingPackageId ? "Paket diperbarui." : "Paket ditambahkan.", timer: 1500, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal menyimpan paket." }); } 
    finally { setIsSavingPackage(false); }
  };

  const editPackage = (pkg) => {
    setEditingPackageId(pkg.id);
    setPackageForm({ name: pkg.name || "", description: pkg.description || "", price: Number(pkg.price || 0), duration_minutes: Number(pkg.duration_minutes || 60), is_active: Boolean(pkg.is_active), image_url: pkg.image_url || "", sort_order: Number(pkg.sort_order || 0) });
    setActiveTab("packages");
  };

  const deletePackage = async (pkg) => {
    const result = await Swal.fire({ icon: "warning", title: "Hapus paket ini?", text: "Data paket akan dihapus.", showCancelButton: true, confirmButtonText: "Hapus", cancelButtonText: "Batal", confirmButtonColor: "#dc2626" });
    if (!result.isConfirmed) return;
    
    setRowActionId(`del_${pkg.id}`);
    try {
      await api.delete(`/admin/packages/${pkg.id}`);
      await fetchData();
      Swal.fire({ icon: "success", title: "Dihapus", text: "Paket berhasil dihapus.", timer: 1500, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal menghapus paket." }); }
    finally { setRowActionId(null); }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSavingSetting(true);
    try {
      await api.patch("/admin/settings", { ...storeSettings, working_hours: normalizeWorkingHours(storeSettings.working_hours) });
      await fetchData();
      Swal.fire({ icon: "success", title: "Tersimpan", text: "Pengaturan berhasil disimpan.", timer: 1500, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal menyimpan pengaturan." }); } 
    finally { setIsSavingSetting(false); }
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setIsSavingAccount(true);
    try {
      await api.patch("/admin/credentials", accountSettings);
      setAccountSettings((prev) => ({ ...prev, password: "" }));
      Swal.fire({ icon: "success", title: "Tersimpan", text: "Akun diupdate.", timer: 1500, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal mengubah akun." }); } 
    finally { setIsSavingAccount(false); }
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData(); formData.append("file", file);
    setIsUploadingLogo(true);
    try {
      const res = await api.post("/admin/upload-image", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setStoreSettings((prev) => ({ ...prev, store_logo_url: res.data.url }));
      Swal.fire({ icon: "success", title: "Logo Diunggah", text: "Klik 'Simpan Semua Perubahan' di bawah.", toast: true, position: 'top-end', timer: 3000, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal upload logo." }); } 
    finally { setIsUploadingLogo(false); e.target.value = null; }
  };

  const handlePackageImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData(); formData.append("file", file);
    setIsUploadingPackageImage(true);
    try {
      const res = await api.post("/admin/upload-image", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setPackageForm((prev) => ({ ...prev, image_url: res.data.url }));
      Swal.fire({ icon: "success", title: "Gambar Diunggah", text: "Klik 'Simpan Paket' di bawah.", toast: true, position: 'top-end', timer: 3000, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal mengupload gambar." }); } 
    finally { setIsUploadingPackageImage(false); e.target.value = null; }
  };

  const applyThemePreset = (preset) => {
    setStoreSettings((prev) => ({ ...prev, theme_primary: preset.primary, theme_accent: preset.accent, theme_background: preset.background, theme_surface: preset.surface, theme_text: preset.text }));
  };

  // ANIMASI LOADING UNTUK APPROVE / REJECT
  const approveRequest = async (id) => {
    setRowActionId(`approve_${id}`);
    try {
      await api.patch(`/admin/booking-requests/${id}/approve`);
      await fetchRequestsSilently();
      Swal.fire({ icon: "success", title: "Approved", text: "Permintaan disetujui.", toast: true, position: 'top-end', timer: 2000, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal approve request." }); }
    finally { setRowActionId(null); }
  };

  const rejectRequest = async (id) => {
    const result = await Swal.fire({ icon: "warning", title: "Tolak permintaan ini?", showCancelButton: true, confirmButtonText: "Tolak", cancelButtonText: "Batal", confirmButtonColor: "#dc2626" });
    if (!result.isConfirmed) return;
    
    setRowActionId(`reject_${id}`);
    try {
      await api.patch(`/admin/booking-requests/${id}/reject`);
      await fetchRequestsSilently();
      Swal.fire({ icon: "success", title: "Rejected", text: "Permintaan ditolak.", toast: true, position: 'top-end', timer: 2000, showConfirmButton: false });
    } catch (err) { Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.detail || "Gagal reject request." }); }
    finally { setRowActionId(null); }
  };

  const statusBadge = (status) => {
    const normalized = (status || "").toLowerCase();
    if (normalized === "approved") return <span className="status-badge ok"><Check size={12} /> Approved</span>;
    if (normalized === "rejected") return <span className="status-badge reject"><X size={12} /> Rejected</span>;
    return <span className="status-badge pending"><Clock size={12} /> Pending</span>;
  };

  if (!token || role !== "admin") return null;

  const navItems = [
    { id: "packages", icon: <Package size={16} />, label: "Paket" },
    { id: "requests", icon: <Clock size={16} />, label: "Permintaan" },
    { id: "settings", icon: <Palette size={16} />, label: "Pengaturan" },
  ];

  return (
    <div className="admin-root">
      <style>{css}</style>
      <nav className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">Admin Panel</div>
          <div className="sidebar-store">{storeSettings.store_name || "Memuat..."}</div>
        </div>
        <div className="sidebar-nav">
          {navItems.map((item) => (
            <button key={item.id} className={`nav-item ${activeTab === item.id ? "active" : ""}`} onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}>
              {item.icon} {item.label}
            </button>
          ))}
        </div>
        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}><LogOut size={16} /> Keluar</button>
        </div>
      </nav>
      <div className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`} onClick={() => setSidebarOpen(false)} />
      <div className="main-area">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="hamburger" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
            <div><div className="topbar-title">{tabLabels[activeTab]}</div><div className="topbar-subtitle">Kelola paket, permintaan, dan pengaturan operasional</div></div>
          </div>
          <div style={{ fontSize: 13, color: "#888" }}>{storeSettings.store_name || ""}</div>
        </header>

        <div className="content">
          {isLoading ? (<div className="card" style={{ padding: 28, textAlign: "center" }}><Loader2 size={28} className="spinner" /></div>) : null}

          {!isLoading && activeTab === "packages" && (
            <div className="split">
              <div className="card">
                <div className="card-header"><span className="card-title">{editingPackageId ? <Edit3 size={16} /> : <Plus size={16} />} {editingPackageId ? "Edit Paket" : "Tambah Paket"}</span></div>
                <form className="card-body" onSubmit={handleSavePackage}>
                  <div className="grid-2">
                    <div className="form-group"><label className="form-label">Nama Paket</label><input className="form-input" type="text" value={packageForm.name} onChange={(e) => setPackageForm({ ...packageForm, name: e.target.value })} required /></div>
                    <div className="form-group"><label className="form-label">Urutan</label><input className="form-input" type="number" value={packageForm.sort_order} onChange={(e) => setPackageForm({ ...packageForm, sort_order: Number(e.target.value) || 0 })} /></div>
                  </div>
                  <div className="form-group"><label className="form-label"><FileText size={13} /> Deskripsi</label><textarea className="form-input" value={packageForm.description} onChange={(e) => setPackageForm({ ...packageForm, description: e.target.value })} /></div>
                  <div className="grid-2">
                    <div className="form-group"><label className="form-label">Harga (Rp)</label><input className="form-input" type="number" min="0" value={packageForm.price} onChange={(e) => setPackageForm({ ...packageForm, price: Number(e.target.value) || 0 })} /></div>
                    <div className="form-group"><label className="form-label">Durasi (menit)</label><input className="form-input" type="number" min="15" step="15" value={packageForm.duration_minutes} onChange={(e) => setPackageForm({ ...packageForm, duration_minutes: Number(e.target.value) || 60 })} /></div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gambar Paket (Opsional)</label>
                    <div style={{ position: "relative" }}>
                      <input className="form-input" type="file" accept="image/*" onChange={handlePackageImageChange} disabled={isUploadingPackageImage} />
                      {isUploadingPackageImage && (<div style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", color: "#888" }}><Loader2 size={18} className="spinner" /></div>)}
                    </div>
                    {packageForm.image_url && !isUploadingPackageImage && (<img src={packageForm.image_url.startsWith("http") ? packageForm.image_url : `${API_URL}${packageForm.image_url}`} alt="Preview" style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "8px", marginTop: "8px", border: "1px solid #ddd" }} />)}
                  </div>
                  <div className="form-group"><label className="checkbox-wrap"><input type="checkbox" checked={packageForm.is_active} onChange={(e) => setPackageForm({ ...packageForm, is_active: e.target.checked })} /> Paket aktif</label></div>
                  <div className="btn-row">
                    <button type="submit" className="btn-primary" disabled={isSavingPackage || isUploadingPackageImage}>{isSavingPackage ? <><Loader2 size={14} className="spinner" /> Menyimpan...</> : <><Save size={14} /> {editingPackageId ? "Update Paket" : "Simpan Paket"}</>}</button>
                    {editingPackageId ? (<button type="button" className="btn-secondary" onClick={() => { setEditingPackageId(null); setPackageForm(emptyPackage); }}>Batal Edit</button>) : null}
                  </div>
                </form>
              </div>

              <div className="card">
                <div className="card-header"><span className="card-title"><Package size={16} /> Daftar Paket</span><span style={{ fontSize: 13, color: "#888" }}>{packages.length} paket</span></div>
                <div className="card-body">
                  {packages.length === 0 ? (<div className="inline-note"><ImageIcon size={18} /> Belum ada paket. Tambahkan paket jasa terlebih dahulu.</div>) : (
                    <div className="packages-grid">
                      {packages.map((pkg) => (
                        <div key={pkg.id} className="pkg-card">
                          {pkg.image_url ? <img className="pkg-thumb" src={pkg.image_url.startsWith("http") ? pkg.image_url : `${API_URL}${pkg.image_url}`} alt={pkg.name} /> : <div className="pkg-thumb" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa" }}><ImageIcon size={24} /></div>}
                          <div className="pkg-head">
                            <div><div className="pkg-name">{pkg.name}</div><div className="pkg-meta">{pkg.duration_minutes} menit • {pkg.is_active ? "Aktif" : "Nonaktif"}</div></div>
                            <div style={{ fontWeight: 800 }}>{formatCurrency(pkg.price)}</div>
                          </div>
                          <div className="cell-sub" style={{ marginTop: 0 }}>{pkg.description || "Tidak ada deskripsi."}</div>
                          <div className="pkg-actions">
                            <button type="button" className="mini-btn" onClick={() => editPackage(pkg)}><Edit3 size={14} /> Edit</button>
                            <button type="button" className="mini-btn danger" onClick={() => deletePackage(pkg)} disabled={rowActionId === `del_${pkg.id}`}>
                              {rowActionId === `del_${pkg.id}` ? <Loader2 size={14} className="spinner" /> : <Trash2 size={14} />} Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {!isLoading && activeTab === "requests" && (
            <div className="card">
              <div className="card-header"><span className="card-title"><Clock size={16} /> Permintaan Booking</span><span style={{ fontSize: 13, color: "#888" }}>{requests.length} request</span></div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Nama</th><th>Paket</th><th>No. HP</th><th>Jadwal Diminta</th><th>Status</th><th>Aksi</th></tr></thead>
                  <tbody>
                    {requests.length === 0 ? (<tr className="empty-row"><td colSpan="6">Belum ada permintaan</td></tr>) : (
                      requests.map((r) => (
                        <tr key={r.id}>
                          <td><div className="cell-name">{r.customer_name}</div>{r.note ? <div className="cell-sub">{r.note}</div> : null}</td>
                          <td><div className="cell-name">{r.package_name}</div></td>
                          <td>{r.customer_phone}</td>
                          <td>{new Date(r.requested_datetime).toLocaleString("id-ID")}</td>
                          <td>{statusBadge(r.status)}</td>
                          <td>
                            {String(r.status || "").toLowerCase() === "pending" ? (
                              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                <button type="button" className="btn-primary" onClick={() => approveRequest(r.id)} disabled={rowActionId === `approve_${r.id}` || rowActionId === `reject_${r.id}`}>
                                  {rowActionId === `approve_${r.id}` ? <Loader2 size={16} className="spinner" /> : <Check size={16} />} Approve
                                </button>
                                <button type="button" className="btn-danger" onClick={() => rejectRequest(r.id)} disabled={rowActionId === `approve_${r.id}` || rowActionId === `reject_${r.id}`}>
                                  {rowActionId === `reject_${r.id}` ? <Loader2 size={16} className="spinner" /> : <X size={16} />} Reject
                                </button>
                              </div>
                            ) : (<span style={{ fontSize: 13, color: "#888" }}>Sudah diproses</span>)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!isLoading && activeTab === "settings" && (
            <div className="split">
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {/* ... (Form Profil & Operasional, tidak ada ubahan logika) ... */}
                <div className="card"><div className="card-header"><span className="card-title"><Store size={16} /> Profil Toko</span></div>
                  <form onSubmit={handleSaveSettings} className="card-body">
                    <div className="form-group"><label className="form-label">Nama Toko</label><input className="form-input" type="text" value={storeSettings.store_name} onChange={(e) => setStoreSettings({ ...storeSettings, store_name: e.target.value })} required /></div>
                    <div className="form-group"><label className="form-label"><FileText size={13} /> Deskripsi Singkat</label><textarea className="form-input" value={storeSettings.store_description} onChange={(e) => setStoreSettings({ ...storeSettings, store_description: e.target.value })} required /></div>
                    <div className="form-group"><label className="form-label"><MapPin size={13} /> Alamat Lengkap</label><textarea className="form-input" value={storeSettings.store_address} onChange={(e) => setStoreSettings({ ...storeSettings, store_address: e.target.value })} required /></div>
                    <div className="form-group"><label className="form-label"><Phone size={13} /> Nomor WhatsApp (628...)</label><input className="form-input" type="tel" inputMode="numeric" value={storeSettings.wa_number} onChange={(e) => setStoreSettings({ ...storeSettings, wa_number: e.target.value })} required /></div>
                  </form>
                </div>
                <div className="card"><div className="card-header"><span className="card-title"><Clock size={16} /> Jam Operasional</span></div>
                  <div className="card-body"><div style={{ display: "grid", gap: 10 }}>
                    {DAY_KEYS.map((day) => { const wh = normalizeWorkingHours(storeSettings.working_hours)[day]; return (
                      <div key={day} className="check-grid">
                        <label className="checkbox-wrap"><input type="checkbox" checked={Boolean(wh.enabled)} onChange={(e) => updateWorkingHour(day, "enabled", e.target.checked)} />{DAY_LABELS[day]}</label>
                        <div style={{ fontSize: 12, color: "#666" }}>{wh.enabled ? "Buka" : "Tutup"}</div>
                        <input className="form-input" type="time" value={wh.start} onChange={(e) => updateWorkingHour(day, "start", e.target.value)} disabled={!wh.enabled} />
                        <input className="form-input" type="time" value={wh.end} onChange={(e) => updateWorkingHour(day, "end", e.target.value)} disabled={!wh.enabled} />
                      </div>
                    ); })}
                  </div></div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="card"><div className="card-header"><span className="card-title"><Palette size={16} /> Branding & Tema</span></div>
                  <div className="card-body">
                    <div className="form-group"><label className="form-label">Upload Logo Toko</label>
                      <div style={{ position: "relative" }}><input className="form-input" type="file" accept="image/*" onChange={handleLogoChange} disabled={isUploadingLogo} />{isUploadingLogo && (<div style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", color: "#888" }}><Loader2 size={18} className="spinner" /></div>)}</div>
                      {storeSettings.store_logo_url && !isUploadingLogo ? (<img src={storeSettings.store_logo_url.startsWith("http") ? storeSettings.store_logo_url : `${API_URL}${storeSettings.store_logo_url}`} alt="Preview Logo" style={{ width: 86, height: 86, borderRadius: 18, objectFit: "cover", marginTop: 12, border: "1px solid #e5e7eb" }} />) : null}
                    </div>
                    <div className="form-group"><label className="form-label">Pilih Tema</label><div className="theme-grid">
                      {THEME_PRESETS.map((preset) => {
                        const active = storeSettings.theme_primary === preset.primary && storeSettings.theme_accent === preset.accent && storeSettings.theme_background === preset.background;
                        return (<button key={preset.name} type="button" className={`theme-card ${active ? "active" : ""}`} onClick={() => applyThemePreset(preset)}><div className="theme-pills"><span className="theme-pill" style={{ background: preset.primary }} /><span className="theme-pill" style={{ background: preset.accent }} /><span className="theme-pill" style={{ background: preset.background }} /></div><div style={{ fontSize: 14, fontWeight: 800, color: "#111" }}>{preset.name}</div></button>);
                      })}
                    </div></div>
                  </div>
                </div>
                <div className="card"><div className="card-header"><span className="card-title"><Lock size={16} /> Keamanan Akun</span></div>
                  <form onSubmit={handleSaveAccount} className="card-body">
                    <div className="form-group"><label className="form-label"><User size={13} /> Username Login</label><input className="form-input" type="text" value={accountSettings.username} onChange={(e) => setAccountSettings({ ...accountSettings, username: e.target.value })} required /></div>
                    <div className="form-group"><label className="form-label"><Lock size={13} /> Password Baru</label><input className="form-input" type="password" placeholder="Kosongkan jika tidak diubah" value={accountSettings.password} onChange={(e) => setAccountSettings({ ...accountSettings, password: e.target.value })} /></div>
                    <button type="submit" className="btn-danger" disabled={isSavingAccount}>{isSavingAccount ? <><Loader2 size={14} className="spinner" /> Menyimpan...</> : <><Save size={14} /> Update Akun</>}</button>
                  </form>
                </div>
                <div style={{ marginTop: 6 }}><button type="button" className="btn-primary" onClick={handleSaveSettings} disabled={isSavingSetting || isUploadingLogo} style={{ width: "100%", padding: 16, fontSize: 15, borderRadius: 14 }}>{isSavingSetting ? <>Menyimpan...</> : <>Simpan Semua Perubahan</>}</button></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}