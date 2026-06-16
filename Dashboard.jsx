import { useState, useEffect } from "react";
import PaymentModal from "../components/PaymentModal";
import BotBuilder from "./BotBuilder";

const API = "";
const PAID_PLANS = ["basic", "spark", "super", "king", "ultra"];
const planColors = {
  basic: "#3b82f6", spark: "#6366f1", super: "#8b5cf6", king: "#3b82f6", ultra: "#ec4899",
};

export default function Dashboard({ user, onLogout, onSubscribe }) {
  const [profile, setProfile] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [tab, setTab] = useState("metrics");

  useEffect(() => {
    try {
      const payload = JSON.parse(atob(user.token.split(".")[1]));
      setProfile(payload);
    } catch {}
  }, [user]);

  useEffect(() => {
    if (!user.token) return;
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.json()).then(d => setDbUser(d)).catch(() => {});
  }, [user.token]);

  const plan = dbUser?.plan || user.plan || "free";
  const isPaid = PAID_PLANS.includes(plan);
  const botAllowance = dbUser?.bot_allowance ?? user.bots ?? 0;

  if (!isPaid) {
    return (
      <div style={{
        minHeight: "100vh", background: "#000",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Orbitron', monospace", padding: 24,
      }}>
        <div style={{
          maxWidth: 480, width: "100%", textAlign: "center",
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(99,102,241,0.2)",
          borderRadius: 20, padding: "48px 40px",
        }}>
          <div style={{ fontSize: 36, marginBottom: 20 }}>🔒</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", letterSpacing: "0.15em", marginBottom: 12 }}>
            ACTIVE SUBSCRIPTION REQUIRED
          </div>
          <p style={{ fontSize: 12, color: "#475569", fontFamily: "system-ui", lineHeight: 1.7, marginBottom: 32 }}>
            The dashboard is only accessible with a verified paid plan.
          </p>
          <button onClick={onSubscribe} style={{
            width: "100%", padding: "14px 0",
            background: "linear-gradient(135deg, #3b82f6, #6366f1)",
            border: "none", borderRadius: 10, color: "#fff",
            fontSize: 11, fontWeight: 700, letterSpacing: "0.2em",
            fontFamily: "'Orbitron', monospace", cursor: "pointer",
            boxShadow: "0 4px 20px rgba(99,102,241,0.35)", marginBottom: 12,
          }}>VIEW PLANS →</button>
          <button onClick={onLogout} style={ghostBtn}>LOGOUT</button>
        </div>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#000", fontFamily: "'Orbitron', monospace", padding: "40px 24px" }}>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <div style={{
              fontSize: 24, fontWeight: 900, letterSpacing: "0.2em",
              background: "linear-gradient(135deg, #3b82f6, #6366f1)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
              filter: "drop-shadow(0 0 12px rgba(99,102,241,0.5))",
            }}>AXXON</div>
            <div style={{ fontSize: 10, color: "#475569", letterSpacing: "0.3em", marginTop: 4 }}>
              CLIENT DASHBOARD
            </div>
          </div>
          <button onClick={onLogout} style={ghostBtn}>LOGOUT</button>
        </div>

        {/* Account card */}
        <div style={{
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 16, padding: "22px 28px", marginBottom: 28,
          display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12,
        }}>
          <div>
            <div style={{ fontSize: 10, color: "#475569", letterSpacing: "0.25em", marginBottom: 4 }}>LOGGED IN AS</div>
            <div style={{ fontSize: 15, color: "#fff", fontFamily: "system-ui" }}>{profile?.email || "—"}</div>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div style={{
              background: "rgba(99,102,241,0.12)", border: `1px solid ${planColors[plan] || "#6366f1"}40`,
              borderRadius: 999, padding: "5px 16px",
              fontSize: 10, color: planColors[plan] || "#6366f1", letterSpacing: "0.2em",
            }}>◆ {plan.toUpperCase()} PLAN</div>
            <div style={{
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 999, padding: "5px 16px",
              fontSize: 10, color: "#94a3b8", letterSpacing: "0.2em",
            }}>{botAllowance === 999 ? "UNLIMITED" : botAllowance} BOTS</div>
            {dbUser?.plan_expires_at && (
              <div style={{
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 999, padding: "5px 16px",
                fontSize: 10, color: "#475569", letterSpacing: "0.1em", fontFamily: "system-ui",
              }}>
                Expires {new Date(dbUser.plan_expires_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
          {[
            { id: "metrics", label: "📊 METRICS" },
            { id: "bots",    label: "🤖 MY BOTS" },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: "10px 22px", borderRadius: 10,
              background: tab === t.id ? "linear-gradient(135deg,#3b82f6,#6366f1)" : "rgba(255,255,255,0.04)",
              border: tab === t.id ? "none" : "1px solid rgba(255,255,255,0.08)",
              color: tab === t.id ? "#fff" : "#475569",
              fontSize: 10, fontWeight: 700, letterSpacing: "0.15em",
              fontFamily: "'Orbitron',monospace", cursor: "pointer",
              boxShadow: tab === t.id ? "0 4px 16px rgba(99,102,241,0.3)" : "none",
              transition: "all 0.2s",
            }}>{t.label}</button>
          ))}
        </div>

        {/* ── METRICS TAB ── */}
        {tab === "metrics" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
              {[
                { label: "ACTIVE BOTS", value: botAllowance === 999 ? "∞" : botAllowance, sub: "bots on your plan" },
                { label: "MESSAGES ALLOWED", value: dbUser?.message_allowance?.toLocaleString() || "0", sub: "total message quota" },
                { label: "HANDOFFS", value: "0", sub: "to live agents" },
              ].map(stat => (
                <div key={stat.label} style={{
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 14, padding: "24px 20px",
                }}>
                  <div style={{ fontSize: 9, color: "#475569", letterSpacing: "0.25em", marginBottom: 12 }}>{stat.label}</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{stat.value}</div>
                  <div style={{ fontSize: 11, color: "#334155", marginTop: 6, fontFamily: "system-ui" }}>{stat.sub}</div>
                </div>
              ))}
            </div>
            <div style={{
              background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.12)",
              borderRadius: 12, padding: "14px 20px", fontSize: 12, color: "#475569",
              fontFamily: "system-ui", textAlign: "center",
            }}>
              Switch to the <strong style={{ color: "#a5b4fc" }}>MY BOTS</strong> tab to create and manage your chatbots
            </div>
          </div>
        )}

        {/* ── BOTS TAB ── */}
        {tab === "bots" && (
          <BotBuilder token={user.token} botAllowance={botAllowance} />
        )}

      </div>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
    </div>
  );
}

const ghostBtn = {
  background: "transparent", border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 8, color: "#94a3b8", fontSize: 10, fontWeight: 700,
  letterSpacing: "0.2em", fontFamily: "'Orbitron', monospace",
  padding: "9px 20px", cursor: "pointer", transition: "all 0.2s",
};
