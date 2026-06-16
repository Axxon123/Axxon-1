import { useState, useEffect } from "react";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import SubscribePage from "./pages/SubscribePage";
import AdminPanel from "./pages/AdminPanel";
import BotPage from "./pages/BotPage";

const PAID_PLANS = ["basic", "spark", "super", "king", "ultra"];

export default function AxxonUI() {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [botId, setBotId] = useState(null);

  useEffect(() => {
    // Detect /bot/:botId URL — show public bot page immediately, no auth needed
    const pathname = window.location.pathname;
    if (pathname.startsWith("/bot/")) {
      const id = pathname.slice(5);
      if (id) { setBotId(id); setPage("botpage"); setLoading(false); return; }
    }

    try {
      const token = localStorage.getItem("axxon_token");
      const plan  = localStorage.getItem("axxon_plan") || "free";
      const bots  = parseInt(localStorage.getItem("axxon_bots") || "0", 10);
      if (token) {
        const u = { token, plan, bots };
        setUser(u);
        setPage(PAID_PLANS.includes(plan) ? "dashboard" : "subscribe");
      }
    } catch {}
    const timer = setTimeout(() => setLoading(false), 3200);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (token, plan, bots) => {
    localStorage.setItem("axxon_token", token);
    localStorage.setItem("axxon_plan",  plan  || "free");
    localStorage.setItem("axxon_bots",  bots  ?? 0);
    const u = { token, plan: plan || "free", bots: bots ?? 0 };
    setUser(u);
    setPage(PAID_PLANS.includes(plan) ? "dashboard" : "subscribe");
  };

  const handleLogout = () => {
    localStorage.removeItem("axxon_token");
    localStorage.removeItem("axxon_plan");
    localStorage.removeItem("axxon_bots");
    setUser(null);
    setPage("landing");
  };

  // Derive email from JWT for SubscribePage
  const userEmail = (() => {
    try { return JSON.parse(atob(user?.token?.split(".")[1]))?.email; } catch { return ""; }
  })();

  return (
    <>
      {/* ── STARTUP SPLASH SCREEN ── */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "#000",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        transition: "opacity 1.5s ease, visibility 1.5s ease",
        opacity: loading ? 1 : 0,
        visibility: loading ? "visible" : "hidden",
        pointerEvents: loading ? "all" : "none",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%,-50%)",
          width: 600, height: 600, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,.14) 0%, transparent 65%)",
          animation: "orbPulse 3s ease-in-out infinite",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%,-50%)",
          width: 1000, height: 1000, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59,130,246,.05) 0%, transparent 65%)",
          animation: "orbPulse 3s ease-in-out 1s infinite",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", inset: 0, opacity: 0.025, pointerEvents: "none",
          backgroundImage: "linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(90deg,rgba(99,102,241,1) 1px,transparent 1px)",
          backgroundSize: "48px 48px",
        }} />
        {[
          { top:32, left:32, borderTop:"1px solid #6366f1", borderLeft:"1px solid #6366f1" },
          { top:32, right:32, borderTop:"1px solid #6366f1", borderRight:"1px solid #6366f1" },
          { bottom:32, left:32, borderBottom:"1px solid #6366f1", borderLeft:"1px solid #6366f1" },
          { bottom:32, right:32, borderBottom:"1px solid #6366f1", borderRight:"1px solid #6366f1" },
        ].map((s, i) => (
          <div key={i} style={{ position:"absolute", width:40, height:40, opacity:0.3, ...s }} />
        ))}

        <div style={{ position:"relative", zIndex:1, textAlign:"center" }}>
          <div style={{
            fontFamily:"'Orbitron',monospace", fontSize:10,
            letterSpacing:"0.5em", color:"#334155", marginBottom:40,
            animation:"fadeInUp 0.8s ease 0.2s both",
          }}>◆ &nbsp; INITIALIZING SYSTEM &nbsp; ◆</div>
          <div style={{
            fontFamily:"'Orbitron',monospace", fontWeight:900,
            fontSize:"clamp(72px,15vw,140px)", letterSpacing:"0.15em", lineHeight:1,
            background:"linear-gradient(135deg,#3b82f6 0%,#6366f1 45%,#8b5cf6 100%)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
            filter:"drop-shadow(0 0 40px rgba(99,102,241,.7)) drop-shadow(0 0 80px rgba(99,102,241,.3))",
            animation:"logoGlow 2.5s ease-in-out infinite, fadeInUp 0.8s ease 0.4s both",
          }}>AXXON</div>
          <div style={{
            width:120, height:1, margin:"28px auto",
            background:"linear-gradient(90deg,transparent,#6366f1,transparent)",
            animation:"fadeInUp 0.8s ease 0.6s both",
          }} />
          <div style={{
            fontFamily:"'Orbitron',monospace", fontSize:13,
            letterSpacing:"0.6em", color:"#334155", marginBottom:48,
            animation:"fadeInUp 0.8s ease 0.7s both",
          }}>O &nbsp; S</div>
          <div style={{
            display:"flex", alignItems:"center", justifyContent:"center", gap:16, marginBottom:64,
            animation:"fadeInUp 0.8s ease 0.9s both",
          }}>
            <div style={{ width:40, height:1, background:"#1e293b" }} />
            <div style={{ fontFamily:"system-ui,sans-serif", fontSize:14, fontWeight:300, color:"#475569", letterSpacing:"0.15em" }}>
              Made by &nbsp;
              <span style={{
                fontFamily:"'Orbitron',monospace", fontWeight:700, fontSize:13,
                background:"linear-gradient(135deg,#3b82f6,#6366f1)",
                WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
                letterSpacing:"0.1em",
              }}>Ahmad</span>
            </div>
            <div style={{ width:40, height:1, background:"#1e293b" }} />
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"center", animation:"fadeInUp 0.8s ease 1.1s both" }}>
            {[["#6366f1","0s"],["#4f6bed","0.2s"],["#8b5cf6","0.4s"]].map(([bg,delay],i) => (
              <div key={i} style={{
                width:7, height:7, borderRadius:"50%", background:bg,
                boxShadow:`0 0 8px ${bg}`,
                animation:`bounceDot 1.4s ease-in-out ${delay} infinite`,
              }} />
            ))}
          </div>
        </div>
        <div style={{
          position:"absolute", bottom:40,
          fontFamily:"'Orbitron',monospace", fontSize:9,
          letterSpacing:"0.3em", color:"#1e293b",
          animation:"fadeIn 1s ease 1.5s both",
        }}>V 1.0.0 &nbsp;◆&nbsp; AXXON OS</div>
      </div>

      {/* ── MAIN APP ── */}
      <div style={{ minHeight:"100vh", background:"#000" }}>
        {page === "botpage" && <BotPage botId={botId} />}
        {page === "landing" && (
          <LandingPage onGetStarted={() => setPage("auth")} onAdmin={() => setPage("admin")} />
        )}
        {page === "auth" && (
          <AuthPage onLogin={handleLogin} onBack={() => setPage("landing")} />
        )}
        {page === "subscribe" && (
          <SubscribePage
            user={{ email: userEmail }}
            onLogout={handleLogout}
          />
        )}
        {page === "dashboard" && (
          <Dashboard
            user={user}
            onLogout={handleLogout}
            onSubscribe={() => setPage("subscribe")}
          />
        )}
        {page === "admin" && (
          <AdminPanel onBack={() => setPage("landing")} />
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=DM+Sans:wght@300;400&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        body { background:#000; color:#fff; -webkit-font-smoothing:antialiased; }
        @keyframes logoGlow {
          0%,100% { filter:drop-shadow(0 0 30px rgba(99,102,241,.5)) drop-shadow(0 0 60px rgba(99,102,241,.2)); }
          50%      { filter:drop-shadow(0 0 70px rgba(99,102,241,1)) drop-shadow(0 0 120px rgba(99,102,241,.5)); }
        }
        @keyframes orbPulse {
          0%,100% { opacity:.6; transform:translate(-50%,-50%) scale(1); }
          50%      { opacity:1;  transform:translate(-50%,-50%) scale(1.06); }
        }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes fadeInUp {
          from { opacity:0; transform:translateY(16px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes bounceDot {
          0%,80%,100% { transform:scale(0.7); opacity:0.4; }
          40%          { transform:scale(1.3); opacity:1; }
        }
        input::placeholder { color:#334155; }
        input:focus, textarea:focus { outline:none; border-color:rgba(99,102,241,0.6) !important; box-shadow:0 0 0 3px rgba(99,102,241,0.1) !important; }
        button { font-family:'Orbitron',monospace; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:rgba(99,102,241,0.3); border-radius:4px; }
      `}</style>
    </>
  );
}
