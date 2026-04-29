import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";
import {
  MapPin,
  Loader2,
  Package,
  Calendar,
  Clock,
  User,
  Phone,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const DAY_LABELS = {
  mon: "Senin",
  tue: "Selasa",
  wed: "Rabu",
  thu: "Kamis",
  fri: "Jumat",
  sat: "Sabtu",
  sun: "Minggu",
};

const DEFAULT_WORKING_HOURS = {
  mon: { enabled: true, start: "09:00", end: "17:00" },
  tue: { enabled: true, start: "09:00", end: "17:00" },
  wed: { enabled: true, start: "09:00", end: "17:00" },
  thu: { enabled: true, start: "09:00", end: "17:00" },
  fri: { enabled: true, start: "09:00", end: "17:00" },
  sat: { enabled: true, start: "09:00", end: "15:00" },
  sun: { enabled: false, start: "09:00", end: "17:00" },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,700;1,9..144,300&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  * { box-sizing:border-box; margin:0; padding:0; }
  :root { --primary:#111111; --accent:#DEFF9A; --bg:#F7F5F0; --surface:#FFFFFF; --text:#111111; }
  body { background: var(--bg); }
  .page { min-height:100vh; background: var(--bg); font-family:'DM Sans',sans-serif; color: var(--text); }
  .hero { background: var(--primary); color:white; padding: 48px 20px 34px; text-align:center; position:relative; overflow:hidden; }
  .hero::before { content:''; position:absolute; top:-60px; left:-40px; width:180px; height:180px; background: radial-gradient(circle, rgba(222,255,154,.12), transparent 70%); border-radius:50%; }
  .hero::after { content:''; position:absolute; right:-40px; bottom:-40px; width:160px; height:160px; background: radial-gradient(circle, rgba(222,255,154,.08), transparent 70%); border-radius:50%; }
  .avatar { width:74px; height:74px; border-radius:20px; background: var(--accent); color:#111; display:flex; align-items:center; justify-content:center; font-family:'Fraunces',serif; font-size:28px; font-weight:700; margin:0 auto 16px; overflow:hidden; position:relative; z-index:1; }
  .avatar img { width:100%; height:100%; object-fit:cover; display:block; }
  .title { font-family:'Fraunces',serif; font-size:28px; font-weight:600; letter-spacing:-.3px; position:relative; z-index:1; }
  .desc { max-width:560px; margin:10px auto 0; color:#c7c7c7; line-height:1.6; font-size:14px; position:relative; z-index:1; }
  .address { display:inline-flex; align-items:center; gap:6px; margin-top:14px; padding:8px 14px; border-radius:999px; border:1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.06); font-size:12px; color:#e5e5e5; position:relative; z-index:1; }
  .body { max-width:1100px; margin:0 auto; padding:22px 16px 60px; }
  .grid { display:grid; grid-template-columns: 1.2fr .8fr; gap:20px; align-items:start; }
  .section { margin-bottom:20px; }
  .section-label { font-size:11px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#8b8b8b; margin-bottom:12px; }
  .card { background:white; border:1px solid #ececec; border-radius:20px; padding:18px; box-shadow:0 1px 0 rgba(16,24,40,.02); }
  .card + .card { margin-top:16px; }
  .card-title { font-family:'Fraunces',serif; font-size:20px; color:#111; margin-bottom:6px; }
  .card-sub { font-size:13px; color:#666; line-height:1.5; }
  .pkg-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; }
  .pkg-btn { width:100%; text-align:left; border:1.5px solid #eee; border-radius:16px; background:#fff; padding:14px; cursor:pointer; transition:all .2s; }
  .pkg-btn:hover { border-color:#111; transform:translateY(-1px); box-shadow:0 10px 20px rgba(0,0,0,.05); }
  .pkg-btn.active { background: var(--primary); color:white; border-color: var(--primary); }
  .pkg-head { display:flex; justify-content:space-between; gap:10px; align-items:flex-start; margin-bottom:10px; }
  .pkg-name { font-weight:800; font-size:16px; line-height:1.3; }
  .pkg-price { font-weight:800; font-size:14px; white-space:nowrap; }
  .pkg-desc { font-size:13px; line-height:1.55; color:#666; }
  .pkg-btn.active .pkg-desc { color:#d7d7d7; }
  .pill-row { display:flex; gap:8px; flex-wrap:wrap; margin-top:10px; }
  .pill { padding:6px 10px; border-radius:999px; font-size:11px; font-weight:700; background:#f5f5f5; color:#444; }
  .pkg-btn.active .pill { background: rgba(222,255,154,.12); color:#fff; }
  .form { background:#fff; border:1px solid #ececec; border-radius:20px; padding:18px; }
  .selected { display:flex; align-items:center; gap:8px; background:#f7f5f0; padding:10px 12px; border-radius:12px; font-size:13px; color:#555; margin-bottom:16px; }
  .field { position:relative; margin-bottom:12px; }
  .field input, .field textarea { width:100%; padding:14px 14px 14px 44px; border-radius:12px; border:1.5px solid #ececec; background:#fafafa; font-size:15px; outline:none; font-family:'DM Sans',sans-serif; }
  .field textarea { min-height:90px; resize:vertical; padding-left:14px; }
  .field input:focus, .field textarea:focus { background:white; border-color:#111; }
  .field-icon { position:absolute; left:14px; top:50%; transform:translateY(-50%); color:#bbb; pointer-events:none; }
  .btn { width:100%; margin-top:4px; padding:15px 16px; background:#25D366; color:white; border:none; border-radius:12px; font-size:15px; font-weight:700; cursor:pointer; display:flex; justify-content:center; align-items:center; gap:8px; }
  .btn:disabled { background:#aaa; cursor:not-allowed; }
  .hours-list { display:grid; gap:10px; }
  .hour-row { display:flex; justify-content:space-between; gap:12px; align-items:center; padding:12px 14px; background:#fafafa; border:1px solid #ececec; border-radius:14px; }
  .hour-day { font-weight:800; color:#111; }
  .hour-time { font-size:13px; color:#666; }
  .empty { padding:34px 18px; text-align:center; color:#888; border:1.5px dashed #ddd; border-radius:16px; background:#fff; }
  .loading, .notfound { min-height:100vh; display:flex; align-items:center; justify-content:center; }
  .spinner { animation: spin 1s linear infinite; }
  @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  .footer { text-align:center; margin-top:18px; font-size:11px; color:#aaa; }
  .footer span { color: var(--accent); }
  .top-note { background:#fff8e1; border:1px solid #ffe08a; color:#8a5b00; padding:12px 14px; border-radius:14px; font-size:13px; line-height:1.5; margin-bottom:16px; }
  @media (max-width: 900px) { .grid { grid-template-columns:1fr; } }
  @media (min-width: 720px) { .hero { padding:56px 28px 42px; } .body { padding:28px 24px 64px; } }
`;

const formatCurrency = (value) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(
    Number(value || 0),
  );

const normalizeWorkingHours = (workingHours) => {
  const base = JSON.parse(JSON.stringify(DEFAULT_WORKING_HOURS));
  if (!workingHours || typeof workingHours !== "object") return base;
  Object.keys(base).forEach((day) => {
    const current = workingHours[day] || {};
    base[day] = {
      enabled: typeof current.enabled === "boolean" ? current.enabled : base[day].enabled,
      start: typeof current.start === "string" ? current.start.slice(0, 5) || base[day].start : base[day].start,
      end: typeof current.end === "string" ? current.end.slice(0, 5) || base[day].end : base[day].end,
    };
  });
  return base;
};

export default function App() {
  const { slug } = useParams();
  const [storeInfo, setStoreInfo] = useState(null);
  const [packages, setPackages] = useState([]);
  const [workingHours, setWorkingHours] = useState(DEFAULT_WORKING_HOURS);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", datetime: "", note: "" });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
  const api = useMemo(() => axios.create({ baseURL: API_URL }), []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [infoRes, pkgRes, hoursRes] = await Promise.all([
        api.get(`/public/${slug}/info`),
        api.get(`/public/${slug}/packages`),
        api.get(`/public/${slug}/working-hours`),
      ]);
      setStoreInfo(infoRes.data);
      setPackages(Array.isArray(pkgRes.data) ? pkgRes.data : []);
      setWorkingHours(normalizeWorkingHours(hoursRes.data?.working_hours));
      setSelectedPackage((prev) => {
        if (!prev) return null;
        return (pkgRes.data || []).find((p) => p.id === prev.id) || null;
      });
    } catch {
      setStoreInfo({ store_name: "NOT_FOUND" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (storeInfo) {
      document.documentElement.style.setProperty("--primary", storeInfo.theme_primary || "#111111");
      document.documentElement.style.setProperty("--accent", storeInfo.theme_accent || "#DEFF9A");
      document.documentElement.style.setProperty("--bg", storeInfo.theme_background || "#F7F5F0");
      document.documentElement.style.setProperty("--surface", storeInfo.theme_surface || "#FFFFFF");
      document.documentElement.style.setProperty("--text", storeInfo.theme_text || "#111111");
    }
  }, [storeInfo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPackage) {
      await Swal.fire({ icon: "info", title: "Pilih paket", text: "Silakan pilih paket terlebih dahulu." });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post(`/public/${slug}/booking-request`, {
        package_id: selectedPackage.id,
        customer_name: form.name,
        customer_phone: form.phone,
        requested_datetime: form.datetime,
        note: form.note,
      });

      let waNumber = storeInfo.wa_number.replace(/\D/g, ''); 
      if (waNumber.startsWith('0')) {
        waNumber = '62' + waNumber.substring(1);
      }

      const tgl = new Date(form.datetime).toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" });
      const waText = `Halo Admin ${storeInfo.store_name},\n\nSaya telah mengirimkan permintaan booking baru dari website:\n\n*Nama:* ${form.name}\n*No. HP:* ${form.phone}\n*Paket:* ${selectedPackage.name}\n*Jadwal:* ${tgl}\n*Catatan:* ${form.note || '-'}\n\nMohon kesediaannya untuk mengecek sistem dan memproses pesanan saya. Terima kasih!`;
      const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;

      await Swal.fire({
        icon: "success",
        title: "Permintaan terkirim!",
        text: "Booking kamu sudah masuk ke sistem. Lanjutkan konfirmasi ke admin via WhatsApp agar segera diproses.",
        confirmButtonText: "Konfirmasi via WhatsApp",
        confirmButtonColor: "#25D366", 
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          window.open(waLink, '_blank');
        }
      });

      setForm({ name: "", phone: "", datetime: "", note: "" });
      setSelectedPackage(null);
    } catch (err) {
      await Swal.fire({
        icon: "error",
        title: "Gagal",
        text: err.response?.data?.detail || "Gagal mengirim permintaan booking.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <style>{css}</style>
        <Loader2 size={32} className="spinner" color="#DEFF9A" />
      </div>
    );
  }

  if (storeInfo?.store_name === "NOT_FOUND") {
    return (
      <div className="notfound">
        <style>{css}</style>
        <div style={{ textAlign: "center" }}>
          <Package size={40} color="#bbb" />
          <h2 style={{ marginTop: 12, fontFamily: "Fraunces, serif", fontSize: 22 }}>Toko Tidak Ditemukan</h2>
          <p style={{ marginTop: 8, color: "#888", fontSize: 14 }}>Link yang kamu akses tidak tersedia.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <style>{css}</style>

      <div className="hero">
        {storeInfo.store_logo_url ? (
          <div className="avatar">
            <img
              src={storeInfo.store_logo_url.startsWith("http") ? storeInfo.store_logo_url : `${API_URL}${storeInfo.store_logo_url}`}
              alt="Logo Toko"
            />
          </div>
        ) : (
          <div className="avatar">{storeInfo.store_name?.charAt(0)?.toUpperCase() || "A"}</div>
        )}

        <div className="title">{storeInfo.store_name}</div>
        {storeInfo.store_description ? <div className="desc">{storeInfo.store_description}</div> : null}
        {storeInfo.store_address ? (
          <div className="address">
            <MapPin size={12} /> {storeInfo.store_address}
          </div>
        ) : null}
      </div>

      <div className="body">
        <div className="grid">
          <div>
            <div className="section">
              <div className="section-label">Paket Tersedia</div>
              <div className="pkg-grid">
                {packages.length === 0 ? (
                  <div className="empty" style={{ gridColumn: "1 / -1" }}>
                    Belum ada paket tersedia.
                  </div>
                ) : (
                  packages.map((pkg) => {
                    const active = selectedPackage?.id === pkg.id;
                    return (
                      <button key={pkg.id} type="button" className={`pkg-btn ${active ? "active" : ""}`} onClick={() => setSelectedPackage(pkg)}>
                        <div className="pkg-head">
                          <div>
                            <div className="pkg-name">{pkg.name}</div>
                            <div className="card-sub" style={{ marginTop: 4 }}>
                              {pkg.duration_minutes} menit
                            </div>
                          </div>
                          <div className="pkg-price">{formatCurrency(pkg.price)}</div>
                        </div>
                        <div className="pkg-desc">{pkg.description || "Tanpa deskripsi."}</div>
                        <div className="pill-row">
                          <div className="pill">Pilih paket</div>
                          <div className="pill">Booking via request</div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="section">
              <div className="section-label">Ajukan Jadwal</div>
              <div className="form">
                <div className="top-note">
                  Silakan pilih paket lalu ajukan tanggal dan jam yang kamu inginkan. Admin akan meninjau permintaan berdasarkan jam operasional di samping.
                </div>

                {selectedPackage ? (
                  <div className="selected">
                    <CheckCircle2 size={14} /> Paket dipilih: <strong>{selectedPackage.name}</strong>
                  </div>
                ) : (
                  <div className="selected" style={{ background: "#fafafa" }}>
                    <Package size={14} /> Belum ada paket dipilih
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="field">
                    <input
                      type="text"
                      placeholder="Nama"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                    <span className="field-icon"><User size={16} /></span>
                  </div>

                  <div className="field">
                    <input
                      type="tel"
                      placeholder="Nomor WhatsApp"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                    <span className="field-icon"><Phone size={16} /></span>
                  </div>

                  <div className="field">
                    <input
                      type="datetime-local"
                      value={form.datetime}
                      onChange={(e) => setForm({ ...form, datetime: e.target.value })}
                      required
                    />
                    <span className="field-icon"><Clock size={16} /></span>
                  </div>

                  <div className="field">
                    <textarea
                      placeholder="Catatan tambahan (opsional)"
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                    />
                  </div>

                  <button className="btn" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="spinner" /> Mengirim...
                      </>
                    ) : (
                      <>
                        Kirim Permintaan <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div>
            <div className="card">
              <div className="card-title">Jam Operasional</div>
              <div className="card-sub">Informasi jam kerja mingguan yang dipakai untuk menerima permintaan booking.</div>
              <div style={{ height: 14 }} />
              <div className="hours-list">
                {Object.entries(workingHours).map(([day, val]) => (
                  <div key={day} className="hour-row">
                    <div className="hour-day">{DAY_LABELS[day]}</div>
                    <div className="hour-time">
                      {val.enabled ? `${val.start} - ${val.end}` : "Tutup"}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-title">Informasi</div>
              <div className="card-sub">
                Setelah permintaan dikirim, admin akan memprosesnya dan menghubungi kamu jika diperlukan.
              </div>
            </div>
          </div>
        </div>

        <div className="footer">
          Powered by <span>PT KUMO TECH INDONESIA</span>
        </div>
      </div>
    </div>
  );
}
