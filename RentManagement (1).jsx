import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts";

// ─── INITIAL DATA ─────────────────────────────────────────────────────────────
const initialTenants = [
  { id: "T001", name: "Alice Wanjiru",    idNo: "12345678", room: "A01", floor: "Ground", type: "1BR",  rent: 18000, paid: 18000, email: "alice@email.com",   phone: "0712345678", joinDate: "2023-01-15", status: "occupied" },
  { id: "T002", name: "Brian Mwangi",     idNo: "23456789", room: "A02", floor: "Ground", type: "2BR",  rent: 25000, paid: 15000, email: "brian@email.com",   phone: "0723456789", joinDate: "2023-03-01", status: "occupied" },
  { id: "T003", name: "Carol Akinyi",     idNo: "34567890", room: "B01", floor: "1st",    type: "1BR",  rent: 18000, paid: 18000, email: "carol@email.com",   phone: "0734567890", joinDate: "2022-11-10", status: "occupied" },
  { id: "T004", name: "David Otieno",     idNo: "45678901", room: "B02", floor: "1st",    type: "Studio",rent:12000, paid: 6000,  email: "david@email.com",   phone: "0745678901", joinDate: "2024-01-20", status: "occupied" },
  { id: "T005", name: "Esther Njoki",     idNo: "56789012", room: "B03", floor: "1st",    type: "2BR",  rent: 25000, paid: 25000, email: "esther@email.com",  phone: "0756789012", joinDate: "2023-07-05", status: "occupied" },
  { id: "T006", name: "Felix Kamau",      idNo: "67890123", room: "C01", floor: "2nd",    type: "3BR",  rent: 35000, paid: 20000, email: "felix@email.com",   phone: "0767890123", joinDate: "2023-09-14", status: "occupied" },
  { id: "T007", name: "Grace Muthoni",    idNo: "78901234", room: "C02", floor: "2nd",    type: "1BR",  rent: 18000, paid: 18000, email: "grace@email.com",   phone: "0778901234", joinDate: "2022-06-01", status: "occupied" },
  { id: "T008", name: "Hassan Omar",      idNo: "89012345", room: "C03", floor: "2nd",    type: "Studio",rent:12000, paid: 12000, email: "hassan@email.com",  phone: "0789012345", joinDate: "2024-02-28", status: "occupied" },
  { id: "T009", name: "Irene Chebet",     idNo: "90123456", room: "D01", floor: "3rd",    type: "2BR",  rent: 25000, paid: 0,     email: "irene@email.com",   phone: "0790123456", joinDate: "2023-05-17", status: "occupied" },
  { id: "T010", name: "James Kariuki",    idNo: "01234567", room: "D02", floor: "3rd",    type: "3BR",  rent: 35000, paid: 35000, email: "james@email.com",   phone: "0701234567", joinDate: "2022-08-22", status: "occupied" },
];

const vacantRooms = [
  { room: "A03", floor: "Ground", type: "Studio", rent: 12000 },
  { room: "D03", floor: "3rd",    type: "1BR",    rent: 18000 },
  { room: "E01", floor: "4th",    type: "3BR",    rent: 35000 },
];

const monthlyCollection = [
  { month: "Aug", collected: 168000, expected: 223000 },
  { month: "Sep", collected: 195000, expected: 223000 },
  { month: "Oct", collected: 210000, expected: 223000 },
  { month: "Nov", collected: 180000, expected: 223000 },
  { month: "Dec", collected: 223000, expected: 223000 },
  { month: "Jan", collected: 149000, expected: 223000 },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getBalance   = t => t.rent - t.paid;
const isCleared    = t => t.paid >= t.rent;
const getStatus    = t => {
  const bal = getBalance(t);
  if (bal === 0)             return { label: "CLEARED",  color: "#22c55e", bg: "#052e16" };
  if (bal < t.rent * 0.5)   return { label: "PARTIAL",  color: "#f59e0b", bg: "#1c1107" };
  return                            { label: "ARREARS",  color: "#ef4444", bg: "#1f0808" };
};

// ─── TOAST / ALERT COMPONENT ─────────────────────────────────────────────────
function Toast({ toasts, dismiss }) {
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: t.type === "success" ? "#052e16" : t.type === "info" ? "#0c1445" : "#1f0808",
          border: `1px solid ${t.type === "success" ? "#22c55e" : t.type === "info" ? "#3b82f6" : "#ef4444"}`,
          borderRadius: 10, padding: "14px 18px", minWidth: 300, maxWidth: 380,
          boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          animation: "slideIn 0.3s ease",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ color: t.type === "success" ? "#22c55e" : t.type === "info" ? "#3b82f6" : "#ef4444", fontWeight: "bold", fontSize: 12, marginBottom: 4 }}>
                {t.type === "success" ? "✅ PAYMENT CLEARED" : t.type === "info" ? "📧 MESSAGE SENT" : "⚠️ ALERT"}
              </div>
              <div style={{ color: "#e2e8f0", fontSize: 12 }}>{t.msg}</div>
            </div>
            <button onClick={() => dismiss(t.id)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 16, marginLeft: 12 }}>×</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function RentManagement() {
  const [token, setToken] = useState(localStorage.getItem('trimex_token') || null);
  const [adminUser, setAdminUser] = useState(null);

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const doRefresh = async () => {
    const rt = localStorage.getItem('trimex_refresh');
    if (!rt) return false;
    try {
      const res = await fetch('/backend/api/refresh.php', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ refresh_token: rt }) });
      const j = await res.json();
      if (j.ok && j.access_token) {
        localStorage.setItem('trimex_token', j.access_token);
        setToken(j.access_token);
        return true;
      }
    } catch (e) {}
    return false;
  };

  useEffect(() => {
    if (!token) { setAdminUser(null); return; }
    // verify token; if invalid, try refresh
    fetch('/backend/api/verify.php', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(async j => {
        if (j.ok) setAdminUser(j.user);
        else {
          const ok = await doRefresh();
          if (!ok) { setAdminUser(null); setToken(null); localStorage.removeItem('trimex_token'); localStorage.removeItem('trimex_refresh'); }
        }
      }).catch(async () => {
        const ok = await doRefresh();
        if (!ok) { setAdminUser(null); setToken(null); localStorage.removeItem('trimex_token'); localStorage.removeItem('trimex_refresh'); }
      });
  }, [token]);

  const doLogin = async (username, password) => {
    setLoginLoading(true); setLoginError('');
    try {
      const fd = new FormData(); fd.append('username', username); fd.append('password', password);
      const res = await fetch('/backend/api/login.php', { method: 'POST', body: fd });
      const j = await res.json();
      if (j.success && j.access_token) {
        localStorage.setItem('trimex_token', j.access_token);
        if (j.refresh_token) localStorage.setItem('trimex_refresh', j.refresh_token);
        setToken(j.access_token);
        setShowLoginModal(false);
        setLoginUser(''); setLoginPass('');
        return true;
      }
      setLoginError(j.error || 'Invalid credentials');
      return false;
    } catch (e) {
      setLoginError('Network error');
      return false;
    } finally { setLoginLoading(false); }
  };

  const doLogout = async () => {
    const rt = localStorage.getItem('trimex_refresh');
    try { await fetch('/backend/api/logout.php', { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ refresh_token: rt }) }); } catch {}
    localStorage.removeItem('trimex_token');
    localStorage.removeItem('trimex_refresh');
    setToken(null); setAdminUser(null);
  };

  const [tenants, setTenants]     = useState(initialTenants);
  const [tab, setTab]             = useState("dashboard");
  const [search, setSearch]       = useState("");
  const [filter, setFilter]       = useState("all");
  const [toasts, setToasts]       = useState([]);
  const [modal, setModal]         = useState(null);   // {type:"pay"|"add"|"view", tenant?}
  const [payAmount, setPayAmount] = useState("");
  const [newTenant, setNewTenant] = useState({ name:"",idNo:"",room:"",floor:"",type:"1BR",rent:"",email:"",phone:"" });
  const [msgModal, setMsgModal]   = useState(null);

  const addToast = (msg, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 5000);
  };
  const dismissToast = id => setToasts(p => p.filter(t => t.id !== id));

  // ── Payment Handler ────────────────────────────────────────────────────────
  const handlePayment = () => {
    const amt = parseFloat(payAmount);
    if (!amt || amt <= 0) return;
    const tenant = modal.tenant;
    const newPaid = Math.min(tenant.paid + amt, tenant.rent);
    setTenants(prev => prev.map(t =>
      t.id === tenant.id ? { ...t, paid: newPaid } : t
    ));
    const nowCleared = newPaid >= tenant.rent;
    if (nowCleared) {
      addToast(`${tenant.name} has CLEARED rent for Room ${tenant.room}. Email sent to ${tenant.email}`, "success");
      setTimeout(() => addToast(`📱 SMS alert sent to ${tenant.phone}: "Dear ${tenant.name.split(" ")[0]}, your rent of KES ${tenant.rent.toLocaleString()} has been fully received. Thank you!"`, "info"), 800);
    } else {
      addToast(`KES ${amt.toLocaleString()} recorded for ${tenant.name}. Balance: KES ${(tenant.rent - newPaid).toLocaleString()}`, "info");
    }
    setModal(null);
    setPayAmount("");
  };

  // ── Add Tenant ─────────────────────────────────────────────────────────────
  const handleAddTenant = () => {
    if (!newTenant.name || !newTenant.room || !newTenant.rent) return;
    const t = {
      ...newTenant,
      id: `T${String(tenants.length + 1).padStart(3,"0")}`,
      rent: parseFloat(newTenant.rent),
      paid: 0,
      joinDate: new Date().toISOString().split("T")[0],
      status: "occupied",
    };
    setTenants(p => [...p, t]);
    addToast(`${t.name} added to Room ${t.room}`, "info");
    setModal(null);
    setNewTenant({ name:"",idNo:"",room:"",floor:"",type:"1BR",rent:"",email:"",phone:"" });
  };

  // ── Filtered tenants ───────────────────────────────────────────────────────
  const filtered = tenants.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.room.toLowerCase().includes(search.toLowerCase()) ||
      t.idNo.includes(search);
    const matchFilter = filter === "all" ? true :
      filter === "cleared" ? isCleared(t) :
      filter === "partial" ? (!isCleared(t) && t.paid > 0) :
      filter === "arrears" ? t.paid === 0 : true;
    return matchSearch && matchFilter;
  });

  // ── Analytics data ─────────────────────────────────────────────────────────
  const totalExpected  = tenants.reduce((a, t) => a + t.rent, 0);
  const totalCollected = tenants.reduce((a, t) => a + t.paid, 0);
  const totalBalance   = totalExpected - totalCollected;
  const clearedCount   = tenants.filter(isCleared).length;
  const partialCount   = tenants.filter(t => !isCleared(t) && t.paid > 0).length;
  const arrearsCount   = tenants.filter(t => t.paid === 0).length;
  const collectionRate = Math.round((totalCollected / totalExpected) * 100);

  const pieData = [
    { name: "Cleared",  value: clearedCount,  color: "#22c55e" },
    { name: "Partial",  value: partialCount,  color: "#f59e0b" },
    { name: "Arrears",  value: arrearsCount,  color: "#ef4444" },
    { name: "Vacant",   value: vacantRooms.length, color: "#64748b" },
  ];

  const typeData = ["Studio","1BR","2BR","3BR"].map(type => ({
    type,
    count:    tenants.filter(t => t.type === type).length,
    revenue:  tenants.filter(t => t.type === type).reduce((a,t) => a + t.paid, 0),
  }));

  // ── Styles ─────────────────────────────────────────────────────────────────
  const S = {
    app:    { background: "#0a0f1e", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Segoe UI', 'Trebuchet MS', sans-serif" },
    header: { background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", borderBottom: "1px solid #1e3a5f", padding: "0 28px" },
    card:   { background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: "20px 22px" },
    btn:    (color="#3b82f6") => ({
      background: color, color: "#fff", border: "none", borderRadius: 7,
      padding: "8px 16px", cursor: "pointer", fontSize: 12, fontWeight: "bold", letterSpacing: 0.5,
    }),
    input:  { background: "#0a0f1e", border: "1px solid #1e3a5f", borderRadius: 7, padding: "9px 14px", color: "#e2e8f0", fontSize: 13, width: "100%", boxSizing: "border-box" },
    label:  { color: "#94a3b8", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", marginBottom: 5, display: "block" },
    overlay:{ position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:20 },
    modal:  { background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:16,padding:"28px 32px",width:"100%",maxWidth:480,maxHeight:"90vh",overflowY:"auto" },
  };

  const tabs = [
    { id:"dashboard", icon:"📊", label:"Dashboard" },
    { id:"tenants",   icon:"🏠", label:"Tenants" },
    { id:"rooms",     icon:"🔑", label:"Rooms" },
    { id:"payments",  icon:"💳", label:"Payments" },
  ];

  return (
    <div style={S.app}>
      <style>{`
        @keyframes slideIn { from { transform: translateX(100px); opacity:0 } to { transform: translateX(0); opacity:1 } }
        ::-webkit-scrollbar { width:6px; height:6px }
        ::-webkit-scrollbar-track { background:#0a0f1e }
        ::-webkit-scrollbar-thumb { background:#1e3a5f; border-radius:3px }
        input::placeholder { color:#334155 }
        select option { background:#0f172a }
      `}</style>

      <Toast toasts={toasts} dismiss={dismissToast} />

      {/* ── HEADER ── */}
      <div style={S.header}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", height:64 }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ fontSize:28 }}>🏢</div>
            <div>
              <div style={{ fontWeight:"bold", fontSize:17, color:"#e2e8f0", letterSpacing:1 }}>RENTAL MANAGER</div>
              <div style={{ fontSize:10, color:"#475569", letterSpacing:3 }}>PROPERTY MANAGEMENT SYSTEM</div>
            </div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <div style={{ background:"#052e16", border:"1px solid #22c55e", borderRadius:8, padding:"6px 14px", color:"#22c55e", fontSize:11 }}>
              ● {clearedCount}/{tenants.length} Cleared
            </div>
            <div style={{ background:"#1c1107", border:"1px solid #f59e0b", borderRadius:8, padding:"6px 14px", color:"#f59e0b", fontSize:11 }}>
              ⚠ {partialCount} Partial
            </div>
            <div style={{ background:"#1f0808", border:"1px solid #ef4444", borderRadius:8, padding:"6px 14px", color:"#ef4444", fontSize:11 }}>
              ✗ {arrearsCount} Arrears
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            {adminUser ? (
              <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                <div style={{ color:'#94a3b8', fontSize:12 }}>Admin: {adminUser.username}</div>
                <button onClick={() => { doLogout(); addToast('Logged out', 'info'); }} style={{ ...S.btn('#ef4444'), padding:'6px 10px', fontSize:12 }}>Logout</button>
              </div>
            ) : (
              <button onClick={() => setShowLoginModal(true)} style={{ ...S.btn('#3b82f6'), padding:'6px 10px', fontSize:12 }}>Admin Login</button>
            )}
          </div>
        </div>
        {/* TABS */}
        <div style={{ display:"flex", gap:4 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: tab===t.id ? "#1e3a5f" : "transparent",
              color: tab===t.id ? "#60a5fa" : "#64748b",
              border:"none", borderBottom: tab===t.id ? "2px solid #3b82f6" : "2px solid transparent",
              padding:"12px 18px", cursor:"pointer", fontSize:13, fontWeight: tab===t.id?"bold":"normal",
            }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding:"24px 28px", maxWidth:1400, margin:"0 auto" }}>

        {/* ═══════════════════════════════ DASHBOARD ═══════════════════════════ */}
        {tab === "dashboard" && (
          <div>
            {/* KPI Cards */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px,1fr))", gap:14, marginBottom:22 }}>
              {[
                { label:"Total Expected",  value:`KES ${totalExpected.toLocaleString()}`,  icon:"💰", color:"#3b82f6" },
                { label:"Total Collected", value:`KES ${totalCollected.toLocaleString()}`, icon:"✅", color:"#22c55e" },
                { label:"Outstanding",     value:`KES ${totalBalance.toLocaleString()}`,   icon:"⚠️", color:"#f59e0b" },
                { label:"Collection Rate", value:`${collectionRate}%`,                     icon:"📈", color: collectionRate>=80?"#22c55e":collectionRate>=50?"#f59e0b":"#ef4444" },
                { label:"Occupied Rooms",  value:`${tenants.length}`,                      icon:"🏠", color:"#8b5cf6" },
                { label:"Vacant Rooms",    value:`${vacantRooms.length}`,                  icon:"🔑", color:"#64748b" },
              ].map(k => (
                <div key={k.label} style={{ ...S.card, borderLeft:`3px solid ${k.color}` }}>
                  <div style={{ fontSize:22, marginBottom:8 }}>{k.icon}</div>
                  <div style={{ color:"#94a3b8", fontSize:10, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>{k.label}</div>
                  <div style={{ color:k.color, fontWeight:"bold", fontSize:22 }}>{k.value}</div>
                </div>
              ))}
            </div>

            {/* Charts Row 1 */}
            <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:16, marginBottom:16 }}>
              <div style={S.card}>
                <div style={{ color:"#94a3b8", fontSize:11, letterSpacing:2, marginBottom:16 }}>MONTHLY COLLECTION TREND (KES)</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={monthlyCollection}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="month" tick={{ fill:"#64748b", fontSize:11 }} />
                    <YAxis tick={{ fill:"#64748b", fontSize:11 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                    <Tooltip contentStyle={{ background:"#0f172a", border:"1px solid #1e3a5f", color:"#e2e8f0", fontSize:11 }} formatter={v => `KES ${v.toLocaleString()}`} />
                    <Legend wrapperStyle={{ fontSize:11, color:"#64748b" }} />
                    <Bar dataKey="expected"  fill="#1e3a5f" name="Expected"  radius={[4,4,0,0]} />
                    <Bar dataKey="collected" fill="#3b82f6" name="Collected" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={S.card}>
                <div style={{ color:"#94a3b8", fontSize:11, letterSpacing:2, marginBottom:16 }}>PAYMENT STATUS MIX</div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={4}>
                      {pieData.map((e,i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background:"#0f172a", border:"1px solid #1e3a5f", color:"#e2e8f0", fontSize:11 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display:"flex", flexWrap:"wrap", gap:10, justifyContent:"center" }}>
                  {pieData.map(p => (
                    <div key={p.name} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11 }}>
                      <div style={{ width:8, height:8, borderRadius:2, background:p.color }} />
                      <span style={{ color:"#94a3b8" }}>{p.name} ({p.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Charts Row 2 */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              <div style={S.card}>
                <div style={{ color:"#94a3b8", fontSize:11, letterSpacing:2, marginBottom:16 }}>REVENUE BY UNIT TYPE</div>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={typeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="type" tick={{ fill:"#64748b", fontSize:11 }} />
                    <YAxis tick={{ fill:"#64748b", fontSize:11 }} tickFormatter={v=>`${(v/1000).toFixed(0)}K`} />
                    <Tooltip contentStyle={{ background:"#0f172a", border:"1px solid #1e3a5f", color:"#e2e8f0", fontSize:11 }} formatter={v=>`KES ${v.toLocaleString()}`} />
                    <Bar dataKey="revenue" fill="#8b5cf6" radius={[4,4,0,0]} name="Collected (KES)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Top Defaulters */}
              <div style={S.card}>
                <div style={{ color:"#94a3b8", fontSize:11, letterSpacing:2, marginBottom:16 }}>TOP OUTSTANDING BALANCES</div>
                {[...tenants].sort((a,b) => getBalance(b)-getBalance(a)).slice(0,5).map(t => (
                  <div key={t.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                    <div>
                      <div style={{ fontSize:13, color:"#e2e8f0" }}>{t.name}</div>
                      <div style={{ fontSize:10, color:"#475569" }}>Room {t.room}</div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ color: getBalance(t)===0?"#22c55e":"#ef4444", fontWeight:"bold", fontSize:13 }}>
                        KES {getBalance(t).toLocaleString()}
                      </div>
                      <div style={{ fontSize:10, color:"#475569" }}>balance</div>
                    </div>
                    <div style={{ width:80, background:"#1e293b", borderRadius:4, height:6, overflow:"hidden" }}>
                      <div style={{ width:`${(t.paid/t.rent)*100}%`, height:"100%", background: isCleared(t)?"#22c55e":"#3b82f6", borderRadius:4 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════ TENANTS ════════════════════════════ */}
        {tab === "tenants" && (
          <div>
            {/* Toolbar */}
            <div style={{ display:"flex", gap:12, marginBottom:18, flexWrap:"wrap", alignItems:"center" }}>
              <input
                style={{ ...S.input, maxWidth:260 }} placeholder="🔍  Search name, room or ID..."
                value={search} onChange={e => setSearch(e.target.value)}
              />
              <select style={{ ...S.input, width:"auto" }} value={filter} onChange={e=>setFilter(e.target.value)}>
                <option value="all">All Tenants</option>
                <option value="cleared">Cleared</option>
                <option value="partial">Partial</option>
                <option value="arrears">Arrears</option>
              </select>
              <div style={{ flex:1 }} />
              <button style={S.btn("#22c55e")} onClick={() => setModal({type:"add"})}>+ Add Tenant</button>
            </div>

            {/* Table */}
            <div style={{ ...S.card, padding:0, overflow:"hidden" }}>
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                  <thead>
                    <tr style={{ background:"#0a0f1e" }}>
                      {["ID","Name","ID No.","Room","Type","Floor","Rent (KES)","Paid (KES)","Balance","Status","Actions"].map(h => (
                        <th key={h} style={{ padding:"12px 14px", textAlign:"left", color:"#475569", fontSize:10, letterSpacing:1, textTransform:"uppercase", borderBottom:"1px solid #1e293b", whiteSpace:"nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t, i) => {
                      const st = getStatus(t);
                      return (
                        <tr key={t.id} style={{ borderBottom:"1px solid #0f1829", background: i%2===0?"transparent":"#090d1a" }}>
                          <td style={{ padding:"11px 14px", color:"#3b82f6", fontWeight:"bold" }}>{t.id}</td>
                          <td style={{ padding:"11px 14px", color:"#e2e8f0", whiteSpace:"nowrap" }}>{t.name}</td>
                          <td style={{ padding:"11px 14px", color:"#64748b" }}>{t.idNo}</td>
                          <td style={{ padding:"11px 14px" }}>
                            <span style={{ background:"#1e293b", borderRadius:5, padding:"3px 10px", color:"#60a5fa", fontSize:12 }}>{t.room}</span>
                          </td>
                          <td style={{ padding:"11px 14px", color:"#94a3b8" }}>{t.type}</td>
                          <td style={{ padding:"11px 14px", color:"#64748b" }}>{t.floor}</td>
                          <td style={{ padding:"11px 14px", color:"#e2e8f0" }}>{t.rent.toLocaleString()}</td>
                          <td style={{ padding:"11px 14px", color:"#22c55e" }}>{t.paid.toLocaleString()}</td>
                          <td style={{ padding:"11px 14px", color: getBalance(t)===0?"#22c55e":"#ef4444", fontWeight:"bold" }}>
                            {getBalance(t).toLocaleString()}
                          </td>
                          <td style={{ padding:"11px 14px" }}>
                            <span style={{ background:st.bg, color:st.color, border:`1px solid ${st.color}40`, borderRadius:6, padding:"3px 10px", fontSize:11, fontWeight:"bold" }}>
                              {st.label}
                            </span>
                          </td>
                          <td style={{ padding:"11px 14px" }}>
                            <div style={{ display:"flex", gap:6 }}>
                              <button style={{ ...S.btn("#3b82f6"), padding:"5px 10px", fontSize:11 }} onClick={() => setModal({type:"view", tenant:t})}>View</button>
                              <button style={{ ...S.btn("#22c55e"), padding:"5px 10px", fontSize:11 }} onClick={() => { setModal({type:"pay", tenant:t}); setPayAmount(""); }}>Pay</button>
                              {isCleared(t) && (
                                <button style={{ ...S.btn("#f59e0b"), padding:"5px 10px", fontSize:11 }} onClick={() => {
                                  addToast(`📧 Cleared receipt resent to ${t.email}`, "info");
                                  setMsgModal(t);
                                }}>📧</button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div style={{ textAlign:"center", padding:40, color:"#475569" }}>No tenants match your search.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════ ROOMS ══════════════════════════════ */}
        {tab === "rooms" && (
          <div>
            <div style={{ color:"#94a3b8", fontSize:11, letterSpacing:2, marginBottom:18 }}>ALL UNITS OVERVIEW</div>
            {/* Occupied */}
            <div style={{ marginBottom:28 }}>
              <div style={{ color:"#60a5fa", fontSize:13, fontWeight:"bold", marginBottom:12 }}>🏠 OCCUPIED UNITS ({tenants.length})</div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(220px,1fr))", gap:12 }}>
                {tenants.map(t => {
                  const st = getStatus(t);
                  return (
                    <div key={t.id} style={{ ...S.card, borderTop:`3px solid ${st.color}`, cursor:"pointer" }} onClick={() => setModal({type:"view",tenant:t})}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                        <span style={{ background:"#1e293b", borderRadius:5, padding:"2px 10px", color:"#60a5fa", fontSize:13, fontWeight:"bold" }}>Room {t.room}</span>
                        <span style={{ color:"#475569", fontSize:11 }}>{t.floor} Fl.</span>
                      </div>
                      <div style={{ color:"#e2e8f0", fontSize:13, marginBottom:2 }}>{t.name}</div>
                      <div style={{ color:"#475569", fontSize:11, marginBottom:10 }}>ID: {t.idNo} · {t.type}</div>
                      <div style={{ background:"#1e293b", borderRadius:4, height:5, marginBottom:8 }}>
                        <div style={{ width:`${Math.min((t.paid/t.rent)*100,100)}%`, height:"100%", background:st.color, borderRadius:4 }} />
                      </div>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:11 }}>
                        <span style={{ color:"#22c55e" }}>Paid: {t.paid.toLocaleString()}</span>
                        <span style={{ color:st.color }}>Bal: {getBalance(t).toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Vacant */}
            <div>
              <div style={{ color:"#64748b", fontSize:13, fontWeight:"bold", marginBottom:12 }}>🔑 VACANT UNITS ({vacantRooms.length})</div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(220px,1fr))", gap:12 }}>
                {vacantRooms.map(r => (
                  <div key={r.room} style={{ ...S.card, borderTop:"3px solid #334155", opacity:0.75 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                      <span style={{ background:"#1e293b", borderRadius:5, padding:"2px 10px", color:"#64748b", fontSize:13, fontWeight:"bold" }}>Room {r.room}</span>
                      <span style={{ color:"#475569", fontSize:11 }}>{r.floor} Fl.</span>
                    </div>
                    <div style={{ color:"#64748b", fontSize:22, margin:"12px 0" }}>🔓</div>
                    <div style={{ color:"#475569", fontSize:12, marginBottom:6 }}>{r.type} · KES {r.rent.toLocaleString()}/mo</div>
                    <span style={{ background:"#1e293b", color:"#475569", borderRadius:6, padding:"3px 10px", fontSize:11 }}>VACANT</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════ PAYMENTS ═══════════════════════════ */}
        {tab === "payments" && (
          <div>
            <div style={{ color:"#94a3b8", fontSize:11, letterSpacing:2, marginBottom:18 }}>PAYMENT LEDGER — JANUARY 2025</div>
            {/* Summary Cards */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px,1fr))", gap:12, marginBottom:22 }}>
              {[
                { label:"Total Billed",     value:`KES ${totalExpected.toLocaleString()}`,  color:"#3b82f6" },
                { label:"Collected",        value:`KES ${totalCollected.toLocaleString()}`, color:"#22c55e" },
                { label:"Outstanding",      value:`KES ${totalBalance.toLocaleString()}`,   color:"#ef4444" },
                { label:"Efficiency",       value:`${collectionRate}%`,                     color: collectionRate>=80?"#22c55e":"#f59e0b" },
              ].map(k => (
                <div key={k.label} style={{ ...S.card, textAlign:"center" }}>
                  <div style={{ color:"#475569", fontSize:10, letterSpacing:1, textTransform:"uppercase", marginBottom:6 }}>{k.label}</div>
                  <div style={{ color:k.color, fontWeight:"bold", fontSize:24 }}>{k.value}</div>
                </div>
              ))}
            </div>
            {/* Payments Table */}
            <div style={{ ...S.card, padding:0, overflow:"hidden" }}>
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                  <thead>
                    <tr style={{ background:"#0a0f1e" }}>
                      {["Tenant","Room","Rent Due","Amount Paid","Balance","% Paid","Status","Action"].map(h => (
                        <th key={h} style={{ padding:"12px 14px", textAlign:"left", color:"#475569", fontSize:10, letterSpacing:1, textTransform:"uppercase", borderBottom:"1px solid #1e293b" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tenants.map((t, i) => {
                      const st = getStatus(t);
                      const pct = Math.round((t.paid/t.rent)*100);
                      return (
                        <tr key={t.id} style={{ borderBottom:"1px solid #0f1829", background:i%2===0?"transparent":"#090d1a" }}>
                          <td style={{ padding:"11px 14px" }}>
                            <div style={{ color:"#e2e8f0" }}>{t.name}</div>
                            <div style={{ color:"#475569", fontSize:10 }}>{t.idNo}</div>
                          </td>
                          <td style={{ padding:"11px 14px" }}>
                            <span style={{ background:"#1e293b", borderRadius:5, padding:"3px 10px", color:"#60a5fa", fontSize:12 }}>{t.room}</span>
                          </td>
                          <td style={{ padding:"11px 14px", color:"#94a3b8" }}>{t.rent.toLocaleString()}</td>
                          <td style={{ padding:"11px 14px", color:"#22c55e", fontWeight:"bold" }}>{t.paid.toLocaleString()}</td>
                          <td style={{ padding:"11px 14px", color:getBalance(t)===0?"#22c55e":"#ef4444", fontWeight:"bold" }}>{getBalance(t).toLocaleString()}</td>
                          <td style={{ padding:"11px 14px" }}>
                            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                              <div style={{ flex:1, background:"#1e293b", borderRadius:4, height:6 }}>
                                <div style={{ width:`${pct}%`, height:"100%", background:st.color, borderRadius:4 }} />
                              </div>
                              <span style={{ color:st.color, fontSize:11, minWidth:32 }}>{pct}%</span>
                            </div>
                          </td>
                          <td style={{ padding:"11px 14px" }}>
                            <span style={{ background:st.bg, color:st.color, border:`1px solid ${st.color}40`, borderRadius:6, padding:"3px 10px", fontSize:11, fontWeight:"bold" }}>{st.label}</span>
                          </td>
                          <td style={{ padding:"11px 14px" }}>
                            <button style={{ ...S.btn("#22c55e"), padding:"5px 12px", fontSize:11 }} onClick={() => { setModal({type:"pay", tenant:t}); setPayAmount(""); }}>
                              Record Payment
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════ MODALS ═════════════════════════════ */}

      {/* Payment Modal */}
      {modal?.type === "pay" && (
        <div style={S.overlay} onClick={() => setModal(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={{ color:"#60a5fa", fontWeight:"bold", fontSize:16, marginBottom:20 }}>💳 Record Payment</div>
            <div style={{ ...S.card, marginBottom:20 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                {[["Tenant", modal.tenant.name],["Room", modal.tenant.room],["Rent Due", `KES ${modal.tenant.rent.toLocaleString()}`],["Already Paid", `KES ${modal.tenant.paid.toLocaleString()}`],["Balance", `KES ${getBalance(modal.tenant).toLocaleString()}`]].map(([k,v]) => (
                  <div key={k}>
                    <div style={S.label}>{k}</div>
                    <div style={{ color:"#e2e8f0", fontSize:13 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
            <label style={S.label}>AMOUNT RECEIVED (KES)</label>
            <input style={{ ...S.input, fontSize:18, fontWeight:"bold", marginBottom:16 }}
              type="number" placeholder="0" value={payAmount} onChange={e => setPayAmount(e.target.value)}
              min={0} max={getBalance(modal.tenant)}
            />
            {payAmount && parseFloat(payAmount) >= getBalance(modal.tenant) && (
              <div style={{ background:"#052e16", border:"1px solid #22c55e", borderRadius:8, padding:"10px 14px", color:"#22c55e", fontSize:12, marginBottom:16 }}>
                ✅ This payment will CLEAR the tenant's balance. An email & SMS alert will be sent automatically.
              </div>
            )}
            <div style={{ display:"flex", gap:10 }}>
              <button style={{ ...S.btn("#22c55e"), flex:1, padding:"11px 0" }} onClick={handlePayment}>Confirm Payment</button>
              <button style={{ ...S.btn("#334155"), flex:1, padding:"11px 0" }} onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* View Tenant Modal */}
      {modal?.type === "view" && (
        <div style={S.overlay} onClick={() => setModal(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
              <div style={{ color:"#60a5fa", fontWeight:"bold", fontSize:16 }}>🏠 Tenant Profile</div>
              <button onClick={() => setModal(null)} style={{ background:"none", border:"none", color:"#64748b", cursor:"pointer", fontSize:20 }}>×</button>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              {[["Tenant ID", modal.tenant.id],["Full Name", modal.tenant.name],["ID Number", modal.tenant.idNo],["Room", modal.tenant.room],["Floor", modal.tenant.floor],["Unit Type", modal.tenant.type],["Email", modal.tenant.email],["Phone", modal.tenant.phone],["Join Date", modal.tenant.joinDate],["Monthly Rent", `KES ${modal.tenant.rent.toLocaleString()}`],["Amount Paid", `KES ${modal.tenant.paid.toLocaleString()}`],["Balance Due", `KES ${getBalance(modal.tenant).toLocaleString()}`]].map(([k,v]) => (
                <div key={k} style={{ background:"#0a0f1e", borderRadius:8, padding:"12px 14px" }}>
                  <div style={S.label}>{k}</div>
                  <div style={{ color:"#e2e8f0", fontSize:13 }}>{v}</div>
                </div>
              ))}
            </div>
            {/* Payment bar */}
            <div style={{ marginTop:20 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, fontSize:12, color:"#64748b" }}>
                <span>Payment Progress</span>
                <span style={{ color: isCleared(modal.tenant)?"#22c55e":"#f59e0b" }}>{Math.round((modal.tenant.paid/modal.tenant.rent)*100)}%</span>
              </div>
              <div style={{ background:"#1e293b", borderRadius:6, height:10 }}>
                <div style={{ width:`${Math.min((modal.tenant.paid/modal.tenant.rent)*100,100)}%`, height:"100%", background: isCleared(modal.tenant)?"#22c55e":"#3b82f6", borderRadius:6, transition:"width 0.5s" }} />
              </div>
            </div>
            <div style={{ display:"flex", gap:10, marginTop:20 }}>
              <button style={{ ...S.btn("#22c55e"), flex:1 }} onClick={() => { setModal({type:"pay", tenant:modal.tenant}); setPayAmount(""); }}>Record Payment</button>
              <button style={{ ...S.btn("#3b82f6"), flex:1 }} onClick={() => { addToast(`📧 Statement emailed to ${modal.tenant.email}`, "info"); setModal(null); }}>Email Statement</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Tenant Modal */}
      {modal?.type === "add" && (
        <div style={S.overlay} onClick={() => setModal(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={{ color:"#60a5fa", fontWeight:"bold", fontSize:16, marginBottom:20 }}>+ Add New Tenant</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[["Full Name","name","text"],["ID Number","idNo","text"],["Room No.","room","text"],["Floor","floor","text"],["Email","email","email"],["Phone","phone","text"],["Monthly Rent (KES)","rent","number"]].map(([label,key,type]) => (
                <div key={key}>
                  <label style={S.label}>{label}</label>
                  <input style={S.input} type={type} value={newTenant[key]} onChange={e => setNewTenant(p => ({...p,[key]:e.target.value}))} />
                </div>
              ))}
              <div>
                <label style={S.label}>Unit Type</label>
                <select style={S.input} value={newTenant.type} onChange={e => setNewTenant(p => ({...p,type:e.target.value}))}>
                  {["Studio","1BR","2BR","3BR"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display:"flex", gap:10, marginTop:20 }}>
              <button style={{ ...S.btn("#22c55e"), flex:1, padding:"11px 0" }} onClick={handleAddTenant}>Add Tenant</button>
              <button style={{ ...S.btn("#334155"), flex:1, padding:"11px 0" }} onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Message Preview Modal */}
      {msgModal && (
        <div style={S.overlay} onClick={() => setMsgModal(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={{ color:"#22c55e", fontWeight:"bold", fontSize:16, marginBottom:20 }}>📬 Message Preview Sent</div>
            <div style={{ background:"#052e16", border:"1px solid #22c55e40", borderRadius:10, padding:18, marginBottom:16 }}>
              <div style={{ color:"#94a3b8", fontSize:10, letterSpacing:1, marginBottom:8 }}>📧 EMAIL — {msgModal.email}</div>
              <div style={{ color:"#e2e8f0", fontSize:13, lineHeight:1.8 }}>
                Dear <strong>{msgModal.name.split(" ")[0]}</strong>,<br/>
                We are pleased to confirm that your rent payment of <strong>KES {msgModal.rent.toLocaleString()}</strong> for Room <strong>{msgModal.room}</strong> has been received in full.<br/><br/>
                Your account is now <strong style={{ color:"#22c55e" }}>CLEARED</strong> for this period. Thank you for your prompt payment.<br/><br/>
                <em>— Property Management Team</em>
              </div>
            </div>
            <div style={{ background:"#0c1a07", border:"1px solid #22c55e40", borderRadius:10, padding:18, marginBottom:20 }}>
              <div style={{ color:"#94a3b8", fontSize:10, letterSpacing:1, marginBottom:8 }}>📱 SMS — {msgModal.phone}</div>
              <div style={{ color:"#e2e8f0", fontSize:13 }}>
                Dear {msgModal.name.split(" ")[0]}, your rent of KES {msgModal.rent.toLocaleString()} for Room {msgModal.room} has been fully received. Your account is CLEARED. Thank you! – Rental Manager
              </div>
            </div>
            <button style={{ ...S.btn("#22c55e"), width:"100%", padding:"11px 0" }} onClick={() => setMsgModal(null)}>Close</button>
          </div>
        </div>
      )}
      {/* Admin Login Modal */}
      {showLoginModal && (
        <div style={S.overlay} onClick={() => setShowLoginModal(false)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <div style={{ color:'#60a5fa', fontWeight:'bold', fontSize:16 }}>Admin Sign In</div>
              <button onClick={() => setShowLoginModal(false)} style={{ background:'none', border:'none', color:'#64748b', cursor:'pointer', fontSize:20 }}>×</button>
            </div>
            <div style={{ marginBottom:10 }}>
              <label style={S.label}>Username</label>
              <input style={S.input} value={loginUser} onChange={e=>setLoginUser(e.target.value)} />
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={S.label}>Password</label>
              <input style={S.input} type="password" value={loginPass} onChange={e=>setLoginPass(e.target.value)} />
            </div>
            {loginError && <div style={{ color:'#ef4444', marginBottom:10 }}>{loginError}</div>}
            <div style={{ display:'flex', gap:10 }}>
              <button style={{ ...S.btn('#3b82f6'), flex:1 }} onClick={async () => { const ok = await doLogin(loginUser, loginPass); if (ok) addToast('Admin signed in', 'success'); else addToast('Sign in failed', 'error'); }}>{loginLoading?'Signing...':'Sign in'}</button>
              <button style={{ ...S.btn('#334155'), flex:1 }} onClick={() => setShowLoginModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
