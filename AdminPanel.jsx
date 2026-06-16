import { useState, useEffect } from "react";

const API = "";

const PLANS = ["basic","spark","super","king","ultra"];
const CRYPTOS = ["USDT","BTC","ETH","SOL"];
const CRYPTO_ICONS = { USDT:"💵", BTC:"₿", ETH:"Ξ", SOL:"◎" };

export default function AdminPanel({ onBack }) {
  const [auth, setAuth] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState("payments");

  // Users
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userMsg, setUserMsg] = useState({ text:"", ok:false });

  // Payment settings
  const [planAPIs, setPlanAPIs] = useState({
    basic:"", spark:"", super:"", king:"", ultra:""
  });
  const [wallets, setWallets] = useState({
    USDT:"", BTC:"", ETH:"", SOL:""
  });
  const [paymentMsg, setPaymentMsg] = useState({ text:"", ok:false });

  // Password
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwMsg, setPwMsg] = useState({ text:"", ok:false });

  // Socials
  const [telegram, setTelegram] = useState("@Wanfortindustries");
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [x, setX] = useState("");
  const [socialMsg, setSocialMsg] = useState({ text:"", ok:false });

  // Chatbot builder
  const [botName, setBotName] = useState("");
  const [botSite, setBotSite] = useState("");
  const [botFAQs, setBotFAQs] = useState("");
  const [botMsg, setBotMsg] = useState({ text:"", ok:false });

  useEffect(() => {
    if (!auth) return;
    fetch(`${API}/api/admin/socials`).then(r => r.json()).then(d => {
      if (d.telegram !== undefined) setTelegram(d.telegram || "");
      if (d.whatsapp !== undefined) setWhatsapp(d.whatsapp || "");
      if (d.instagram !== undefined) setInstagram(d.instagram || "");
      if (d.x !== undefined) setX(d.x || "");
    }).catch(() => {});
    fetch(`${API}/api/admin/wallets`).then(r => r.json()).then(d => {
      setWallets({ USDT: d.USDT || "", BTC: d.BTC || "", ETH: d.ETH || "", SOL: d.SOL || "" });
    }).catch(() => {});
  }, [auth]);

  function handleAdminLogin() {
    if (passcode === "2712") { setAuth(true); setAuthError(""); }
    else setAuthError("Incorrect passcode");
  }

  async function handleSavePayments() {
    setPaymentMsg({ text:"", ok:false });
    try {
      const res = await fetch(`${API}/api/admin/update-payments`, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ planAPIs, wallets }),
      });
      const data = await res.json();
      setPaymentMsg({ text: data.message || data.error, ok: res.ok });
    } catch { setPaymentMsg({ text:"Request failed", ok:false }); }
  }

  async function handleUpdatePassword() {
    setPwMsg({ text:"", ok:false });
    if (newPw !== confirmPw) { setPwMsg({ text:"Passwords do not match", ok:false }); return; }
    try {
      const res = await fetch(`${API}/api/admin/update-password`, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ current_password:currentPw, new_password:newPw, confirm_password:confirmPw }),
      });
      const data = await res.json();
      setPwMsg({ text: data.message || data.error, ok: res.ok });
      if (res.ok) { setCurrentPw(""); setNewPw(""); setConfirmPw(""); }
    } catch { setPwMsg({ text:"Request failed", ok:false }); }
  }

  async function handleUpdateSocials() {
    setSocialMsg({ text:"", ok:false });
    try {
      const res = await fetch(`${API}/api/admin/update-socials`, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ telegram, whatsapp, instagram, x }),
      });
      const data = await res.json();
      setSocialMsg({ text: data.message || data.error, ok: res.ok });
    } catch { setSocialMsg({ text:"Request failed", ok:false }); }
  }

  async function loadUsers() {
    setUsersLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/users`);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch { setUsers([]); }
    setUsersLoading(false);
  }

  async function handleVerifyUser(user_id) {
    setUserMsg({ text:"", ok:false });
    try {
      const res = await fetch(`${API}/api/admin/verify-user`, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ user_id }),
      });
      const data = await res.json();
      setUserMsg({ text: data.message || data.error, ok: res.ok });
      if (res.ok) loadUsers();
    } catch { setUserMsg({ text:"Request failed", ok:false }); }
  }

  async function handleDeleteUser(user_id) {
    if (!window.confirm("Delete this user? This cannot be undone.")) return;
    setUserMsg({ text:"", ok:false });
    try {
      const res = await fetch(`${API}/api/admin/delete-user`, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ user_id }),
      });
      const data = await res.json();
      setUserMsg({ text: data.message || data.error, ok: res.ok });
      if (res.ok) loadUsers();
    } catch { setUserMsg({ text:"Request failed", ok:false }); }
  }

  async function handleCreateBot() {
    setBotMsg({ text:"", ok:false });
    if (!botName || !botFAQs) { setBotMsg({ text:"Bot name and FAQs required", ok:false }); return; }
    try {
      const res = await fetch(`${API}/api/admin/create-bot`, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ name:botName, website:botSite, faqs:botFAQs }),
      });
      const data = await res.json();
      setBotMsg({ text: data.message || data.error, ok: res.ok });
      if (res.ok) { setBotName(""); setBotSite(""); setBotFAQs(""); }
    } catch { setBotMsg({ text:"Request failed", ok:false }); }
  }

  const tabs = [
    { id:"payments", label:"💳 Payments" },
    { id:"wallets",  label:"🔐 Wallets" },
    { id:"users",    label:"👥 Users" },
    { id:"chatbot",  label:"🤖 My Chatbot" },
    { id:"socials",  label:"🔗 Socials" },
    { id:"security", label:"🔒 Security" },
  ];

  // ── AUTH GATE ──────────────────────────────────────────────────────────────
  if (!auth) {
    return (
      <div style={{
        minHeight:"100vh", background:"#000",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontFamily:"'Orbitron',monospace", padding:24,
        position:"relative", overflow:"hidden",
      }}>
        <div style={{
          position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)",
          width:500, height:500, borderRadius:"50%",
          background:"radial-gradient(circle,rgba(239,68,68,.08) 0%,transparent 70%)",
          pointerEvents:"none",
        }}/>
        <div style={{
          width:"100%", maxWidth:380,
          background:"rgba(10,10,20,0.96)",
          border:"1px solid rgba(239,68,68,0.2)",
          borderRadius:20, padding:"44px 40px",
          boxShadow:"0 0 60px rgba(239,68,68,0.06)",
          position:"relative", zIndex:1,
        }}>
          <button onClick={onBack} style={backBtn}>← BACK</button>
          <div style={{ fontSize:10, color:"#ef4444", letterSpacing:".3em", marginBottom:8 }}>◆ RESTRICTED ACCESS</div>
          <h2 style={{ fontSize:20, fontWeight:900, color:"#fff", marginBottom:32, letterSpacing:".1em" }}>ADMIN CONSOLE</h2>
          <label style={labelStyle}>MASTER PASSCODE</label>
          <input
            type="password" value={passcode}
            onChange={e=>setPasscode(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAdminLogin()}
            placeholder="••••" style={inputStyle}
          />
          {authError && <div style={{ ...msgBox(false), marginTop:12 }}>{authError}</div>}
          <button onClick={handleAdminLogin} style={{ ...submitBtn, marginTop:24, background:"linear-gradient(135deg,#ef4444,#dc2626)" }}>
            AUTHENTICATE
          </button>
        </div>
        <Styles/>
      </div>
    );
  }

  // ── MAIN PANEL ─────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight:"100vh", background:"#000", fontFamily:"'Orbitron',monospace", padding:"40px 24px" }}>
      <div style={{ maxWidth:900, margin:"0 auto" }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:40 }}>
          <div>
            <div style={{ fontSize:10, color:"#ef4444", letterSpacing:".3em", marginBottom:6 }}>◆ ADMIN CONSOLE</div>
            <div style={{
              fontSize:26, fontWeight:900, letterSpacing:".15em",
              background:"linear-gradient(135deg,#3b82f6,#6366f1)",
              WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
            }}>AXXON</div>
          </div>
          <button onClick={onBack} style={ghostBtnStyle}>← EXIT</button>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:32 }}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{
              padding:"10px 18px", borderRadius:10,
              background: activeTab===t.id ? "linear-gradient(135deg,#3b82f6,#6366f1)" : "rgba(255,255,255,0.04)",
              border: activeTab===t.id ? "none" : "1px solid rgba(255,255,255,0.08)",
              color: activeTab===t.id ? "#fff" : "#475569",
              fontSize:10, fontWeight:700, letterSpacing:".15em",
              fontFamily:"'Orbitron',monospace", cursor:"pointer",
              boxShadow: activeTab===t.id ? "0 4px 16px rgba(99,102,241,0.3)" : "none",
              transition:"all 0.2s",
            }}>{t.label}</button>
          ))}
        </div>

        {/* ── PAYMENTS TAB (Card/Fiat API per plan) ── */}
        {activeTab==="payments" && (
          <div style={cardStyle}>
            <div style={cardHdr}>💳 &nbsp; CARD / FIAT PAYMENT API — PER PLAN</div>
            <p style={cardDesc}>
              Enter your payment gateway API key for each plan. Clients paying with card/fiat will use this key.
              The gateway will auto-convert to their local currency using live exchange rates.
            </p>
            <div style={{ display:"grid", gap:16 }}>
              {PLANS.map(plan=>(
                <div key={plan}>
                  <label style={labelStyle}>
                    {plan.toUpperCase()} PLAN — API KEY
                    <span style={{ color:"#334155", marginLeft:10, fontSize:9 }}>(for card & fiat payments)</span>
                  </label>
                  <input
                    type="text"
                    value={planAPIs[plan]}
                    onChange={e=>setPlanAPIs(p=>({...p,[plan]:e.target.value}))}
                    placeholder={`Paste your ${plan} plan gateway API key here`}
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
            {paymentMsg.text && <div style={{ ...msgBox(paymentMsg.ok), marginTop:16 }}>{paymentMsg.text}</div>}
            <button onClick={handleSavePayments} style={{ ...submitBtn, marginTop:20 }}>SAVE PAYMENT SETTINGS</button>
          </div>
        )}

        {/* ── WALLETS TAB ── */}
        {activeTab==="wallets" && (
          <div style={cardStyle}>
            <div style={cardHdr}>🔐 &nbsp; CRYPTO WALLET ADDRESSES</div>
            <p style={cardDesc}>
              Enter your wallet address for each cryptocurrency. When a client pays with crypto, funds will be sent here.
              All crypto prices are automatically calculated from the fixed USDT plan price using live market rates.
            </p>
            <div style={{ display:"grid", gap:16 }}>
              {CRYPTOS.map(coin=>(
                <div key={coin}>
                  <label style={labelStyle}>
                    <span style={{ marginRight:8 }}>{CRYPTO_ICONS[coin]}</span>
                    {coin} WALLET ADDRESS
                  </label>
                  <input
                    type="text"
                    value={wallets[coin]}
                    onChange={e=>setWallets(w=>({...w,[coin]:e.target.value}))}
                    placeholder={`Enter your ${coin} wallet address`}
                    style={{ ...inputStyle, fontFamily:"monospace", fontSize:12 }}
                  />
                  {wallets[coin] && (
                    <div style={{ marginTop:6, fontSize:10, color:"#22c55e", letterSpacing:".05em", fontFamily:"monospace" }}>
                      ✓ Saved: {wallets[coin].slice(0,16)}...{wallets[coin].slice(-8)}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {paymentMsg.text && <div style={{ ...msgBox(paymentMsg.ok), marginTop:16 }}>{paymentMsg.text}</div>}
            <button onClick={handleSavePayments} style={{ ...submitBtn, marginTop:20 }}>SAVE WALLET ADDRESSES</button>
          </div>
        )}

        {/* ── USERS TAB ── */}
        {activeTab==="users" && (
          <div style={cardStyle}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
              <div style={cardHdr}>👥 &nbsp; USER MANAGEMENT</div>
              <button onClick={loadUsers} style={{ ...ghostBtnStyle, fontSize:9, padding:"8px 14px" }}>
                🔄 REFRESH
              </button>
            </div>
            <p style={cardDesc}>
              Manually verify clients who didn't receive their OTP email, or delete unwanted accounts.
            </p>
            {userMsg.text && <div style={{ ...msgBox(userMsg.ok), marginBottom:16 }}>{userMsg.text}</div>}
            {usersLoading ? (
              <div style={{ color:"#475569", fontSize:12, fontFamily:"system-ui", padding:"20px 0" }}>Loading users...</div>
            ) : users.length === 0 ? (
              <div style={{ color:"#334155", fontSize:12, fontFamily:"system-ui", padding:"20px 0", textAlign:"center" }}>
                No users yet. Click Refresh to load.
              </div>
            ) : (
              <div style={{ display:"grid", gap:10 }}>
                {users.map(u => (
                  <div key={u.id} style={{
                    background:"rgba(255,255,255,0.03)",
                    border:`1px solid ${u.email_verified ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)"}`,
                    borderRadius:12, padding:"16px 20px",
                    display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12,
                  }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, color:"#fff", fontFamily:"system-ui", marginBottom:4, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                        {u.email}
                      </div>
                      <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
                        <span style={{
                          fontSize:9, letterSpacing:".15em", fontWeight:700,
                          color: u.email_verified ? "#4ade80" : "#f87171",
                        }}>
                          {u.email_verified ? "✓ VERIFIED" : "✗ UNVERIFIED"}
                        </span>
                        <span style={{ fontSize:9, color:"#475569", letterSpacing:".1em" }}>
                          PLAN: {u.plan?.toUpperCase() || "FREE"}
                        </span>
                        <span style={{ fontSize:9, color:"#334155", letterSpacing:".05em", fontFamily:"system-ui" }}>
                          {new Date(u.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:8 }}>
                      {!u.email_verified && (
                        <button onClick={()=>handleVerifyUser(u.id)} style={{
                          padding:"8px 14px", borderRadius:8,
                          background:"linear-gradient(135deg,#22c55e,#16a34a)",
                          border:"none", color:"#fff", fontSize:9, fontWeight:700,
                          letterSpacing:".15em", fontFamily:"'Orbitron',monospace", cursor:"pointer",
                        }}>✓ VERIFY</button>
                      )}
                      <button onClick={()=>handleDeleteUser(u.id)} style={{
                        padding:"8px 14px", borderRadius:8,
                        background:"rgba(239,68,68,0.1)",
                        border:"1px solid rgba(239,68,68,0.25)",
                        color:"#f87171", fontSize:9, fontWeight:700,
                        letterSpacing:".15em", fontFamily:"'Orbitron',monospace", cursor:"pointer",
                      }}>🗑 DELETE</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── MY CHATBOT TAB ── */}
        {activeTab==="chatbot" && (
          <div style={cardStyle}>
            <div style={cardHdr}>🤖 &nbsp; CREATE MY ADMIN CHATBOT (FREE)</div>
            <p style={cardDesc}>
              Build your own chatbot here — free, no plan required. Train it with your FAQs and deploy it on your website.
            </p>
            <div style={{ display:"grid", gap:16 }}>
              <div>
                <label style={labelStyle}>CHATBOT NAME</label>
                <input type="text" value={botName} onChange={e=>setBotName(e.target.value)}
                  placeholder="e.g. Axxon Support Bot" style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>WEBSITE URL (optional)</label>
                <input type="text" value={botSite} onChange={e=>setBotSite(e.target.value)}
                  placeholder="https://your-website.com" style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>FAQ TRAINING DATA</label>
                <textarea
                  value={botFAQs}
                  onChange={e=>setBotFAQs(e.target.value)}
                  placeholder={"Q: What is Axxon?\nA: Axxon is an AI chatbot platform.\n\nQ: How do I get started?\nA: Sign up and choose a plan..."}
                  style={{ ...inputStyle, height:200, resize:"vertical", fontFamily:"system-ui", lineHeight:1.7 }}
                />
              </div>
            </div>
            {botMsg.text && <div style={{ ...msgBox(botMsg.ok), marginTop:16 }}>{botMsg.text}</div>}
            <button onClick={handleCreateBot} style={{ ...submitBtn, marginTop:20 }}>CREATE CHATBOT</button>
          </div>
        )}

        {/* ── SOCIALS TAB ── */}
        {activeTab==="socials" && (
          <div style={cardStyle}>
            <div style={cardHdr}>🔗 &nbsp; CONTACT CHANNELS</div>
            <p style={cardDesc}>
              These links power the chatbot "Talk to a Live Agent" button and the footer social icons on the landing page.
            </p>
            <div style={{ display:"grid", gap:16 }}>
              <div>
                <label style={labelStyle}>TELEGRAM HANDLE</label>
                <input type="text" value={telegram} onChange={e=>setTelegram(e.target.value)}
                  placeholder="@handle" style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>WHATSAPP NUMBER / LINK</label>
                <input type="text" value={whatsapp} onChange={e=>setWhatsapp(e.target.value)}
                  placeholder="+1234567890 or wa.me link" style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>INSTAGRAM HANDLE</label>
                <input type="text" value={instagram} onChange={e=>setInstagram(e.target.value)}
                  placeholder="@handle" style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>𝕏 (TWITTER) HANDLE</label>
                <input type="text" value={x} onChange={e=>setX(e.target.value)}
                  placeholder="@handle" style={inputStyle}/>
              </div>
            </div>
            {socialMsg.text && <div style={{ ...msgBox(socialMsg.ok), marginTop:16 }}>{socialMsg.text}</div>}
            <button onClick={handleUpdateSocials} style={{ ...submitBtn, marginTop:20 }}>SAVE CONTACT LINKS</button>
          </div>
        )}

        {/* ── SECURITY TAB ── */}
        {activeTab==="security" && (
          <div style={cardStyle}>
            <div style={cardHdr}>🔒 &nbsp; SECURITY SETTINGS</div>
            <p style={cardDesc}>Update the master admin panel passcode.</p>
            <div style={{ display:"grid", gap:16 }}>
              <div>
                <label style={labelStyle}>CURRENT PASSWORD</label>
                <input type="password" value={currentPw} onChange={e=>setCurrentPw(e.target.value)}
                  placeholder="Enter current password" style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>NEW PASSWORD</label>
                <input type="password" value={newPw} onChange={e=>setNewPw(e.target.value)}
                  placeholder="Enter new password" style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>CONFIRM NEW PASSWORD</label>
                <input type="password" value={confirmPw} onChange={e=>setConfirmPw(e.target.value)}
                  placeholder="Confirm new password" style={inputStyle}/>
              </div>
            </div>
            {pwMsg.text && <div style={{ ...msgBox(pwMsg.ok), marginTop:16 }}>{pwMsg.text}</div>}
            <button onClick={handleUpdatePassword} style={{ ...submitBtn, marginTop:20, background:"linear-gradient(135deg,#ef4444,#dc2626)" }}>
              UPDATE PASSWORD
            </button>
          </div>
        )}

      </div>
      <Styles/>
    </div>
  );
}

function Styles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
      input:focus, textarea:focus { outline:none; border-color:rgba(99,102,241,0.6)!important; box-shadow:0 0 0 3px rgba(99,102,241,0.1)!important; }
      input::placeholder, textarea::placeholder { color:#334155; }
    `}</style>
  );
}

const cardStyle = {
  background:"rgba(255,255,255,0.03)",
  backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
  border:"1px solid rgba(255,255,255,0.08)",
  borderRadius:16, padding:"32px 28px", marginBottom:24,
};
const cardHdr = { fontSize:13, fontWeight:700, letterSpacing:".2em", color:"#fff", marginBottom:10 };
const cardDesc = { fontSize:12, color:"#475569", fontFamily:"system-ui", lineHeight:1.7, marginBottom:24, letterSpacing:".01em" };
const labelStyle = { display:"block", fontSize:9, letterSpacing:".25em", color:"#475569", marginBottom:8 };
const inputStyle = {
  width:"100%", background:"rgba(255,255,255,0.04)",
  border:"1px solid rgba(255,255,255,0.1)", borderRadius:10,
  color:"#fff", fontSize:13, padding:"13px 16px",
  fontFamily:"'Orbitron',monospace", transition:"all 0.2s",
};
const submitBtn = {
  padding:"14px 28px",
  background:"linear-gradient(135deg,#3b82f6,#6366f1)",
  border:"none", borderRadius:10, color:"#fff",
  fontSize:11, fontWeight:700, letterSpacing:".2em",
  fontFamily:"'Orbitron',monospace", cursor:"pointer",
  boxShadow:"0 4px 20px rgba(99,102,241,0.3)", transition:"all 0.2s",
};
const ghostBtnStyle = {
  background:"transparent", border:"1px solid rgba(255,255,255,0.1)",
  borderRadius:8, color:"#475569", fontSize:10, fontWeight:700,
  letterSpacing:".2em", fontFamily:"'Orbitron',monospace",
  padding:"10px 20px", cursor:"pointer",
};
const backBtn = {
  background:"none", border:"none", color:"#475569",
  fontSize:11, letterSpacing:".2em", cursor:"pointer",
  marginBottom:28, padding:0, fontFamily:"'Orbitron',monospace",
  display:"block",
};
const msgBox = (ok) => ({
  background: ok?"rgba(34,197,94,0.08)":"rgba(239,68,68,0.08)",
  border:`1px solid ${ok?"rgba(34,197,94,0.25)":"rgba(239,68,68,0.25)"}`,
  borderRadius:8, padding:"10px 14px",
  fontSize:12, color: ok?"#4ade80":"#f87171",
  fontFamily:"system-ui",
});
