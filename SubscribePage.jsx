import { useState } from "react";
import PaymentModal from "../components/PaymentModal";

const PLANS = [
  {
    id: "basic", name: "BASIC", price: 100, duration: "7 Days",
    messages: "5,000", bots: "2", color: "#6366f1",
    features: ["2 Chatbots", "5,000 Messages", "7 Day Access", "Basic Analytics", "Email Support", "FAQ Training"],
  },
  {
    id: "spark", name: "SPARK", price: 300, duration: "30 Days",
    messages: "50,000", bots: "6", color: "#3b82f6",
    features: ["6 Chatbots", "50,000 Messages", "30 Day Access", "Advanced Analytics", "Priority Support", "FAQ Training"],
  },
  {
    id: "super", name: "SUPER", price: 700, duration: "30 Days",
    messages: "200,000", bots: "20", color: "#6366f1",
    features: ["20 Chatbots", "200,000 Messages", "30 Day Access", "Real-time Analytics", "Priority Support", "Human Handoff", "Custom Branding"],
  },
  {
    id: "king", name: "KING", price: 4000, duration: "1 Year",
    messages: "20,000,000", bots: "Unlimited", color: "#3b82f6",
    features: ["Unlimited Chatbots", "20M Messages", "1 Year Access", "Real-time Analytics", "Dedicated Support", "Human Handoff", "White Label", "API Access"],
    featured: true,
  },
  {
    id: "ultra", name: "ULTRA", price: 20000, duration: "Lifetime",
    messages: "Unlimited", bots: "Unlimited", color: "#6366f1",
    features: ["Unlimited Chatbots", "Unlimited Messages", "Lifetime Access", "Real-time Analytics", "24/7 VIP Support", "Human Handoff", "White Label", "API Access", "Custom Integrations"],
  },
];

export default function SubscribePage({ user, onLogout }) {
  const [selectedPlan, setSelectedPlan] = useState(null);

  return (
    <div style={{ minHeight: "100vh", background: "#000", fontFamily: "'Orbitron', monospace" }}>

      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "0 40px", height: 72,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(99,102,241,0.15)",
      }}>
        <div style={{
          fontFamily: "'Orbitron', monospace", fontWeight: 900, fontSize: 28,
          letterSpacing: "0.2em",
          background: "linear-gradient(135deg, #3b82f6 0%, #6366f1 60%, #8b5cf6 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          filter: "drop-shadow(0 0 16px rgba(99,102,241,0.7))",
          cursor: "default", userSelect: "none",
        }}>AXXON</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 10, color: "#475569", letterSpacing: "0.1em", fontFamily: "system-ui" }}>{user?.email}</span>
          <button onClick={onLogout} style={ghostBtn}>LOGOUT</button>
        </div>
      </nav>

      <section style={{ paddingTop: 180, paddingBottom: 80, textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "20%", left: "15%", width: 400, height: 400,
          background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
          borderRadius: "50%", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "30%", right: "10%", width: 300, height: 300,
          background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)",
          borderRadius: "50%", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1, padding: "0 24px" }}>
          <div style={{
            display: "inline-block",
            background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)",
            borderRadius: 999, padding: "6px 20px", fontSize: 11,
            letterSpacing: "0.3em", color: "#6366f1", marginBottom: 32,
          }}>◆ ENTERPRISE AI CHATBOT PLATFORM</div>
          <h1 style={{
            fontSize: "clamp(36px, 7vw, 96px)", fontWeight: 900, letterSpacing: "0.08em", lineHeight: 1.05,
            background: "linear-gradient(135deg, #fff 0%, #94a3b8 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            marginBottom: 24,
          }}>AXXON OS</h1>
          <p style={{
            fontSize: "clamp(14px, 2vw, 18px)", color: "#64748b",
            maxWidth: 520, margin: "0 auto 16px", lineHeight: 1.7,
            letterSpacing: "0.03em", fontFamily: "system-ui, sans-serif", fontWeight: 400,
          }}>
            Deploy intelligent AI chatbots in minutes. Train on your FAQs, handle customer queries 24/7, and escalate to humans seamlessly.
          </p>
          <p style={{ fontSize: 13, color: "#6366f1", letterSpacing: "0.1em", marginBottom: 48 }}>
            Select a plan below to activate your account.
          </p>
        </div>
      </section>

      <section style={{ padding: "0 24px 60px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          {[
            { icon: "🤖", title: "AI-Powered Bots", desc: "GPT-4o trained on your FAQs" },
            { icon: "⚡", title: "Instant Deploy", desc: "Go live with one script tag" },
            { icon: "🔁", title: "Human Handoff", desc: "Escalate to Telegram, WhatsApp" },
            { icon: "📊", title: "Live Analytics", desc: "Track messages and handoffs" },
          ].map(f => (
            <div key={f.title} style={{
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 14, padding: "20px 18px",
            }}>
              <div style={{ fontSize: 24, marginBottom: 10 }}>{f.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", letterSpacing: "0.1em", marginBottom: 6 }}>{f.title}</div>
              <div style={{ fontSize: 12, color: "#475569", fontFamily: "system-ui" }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: "0 24px 80px", maxWidth: 1400, margin: "0 auto" }}>
        <h2 style={{
          textAlign: "center", fontSize: "clamp(20px, 4vw, 38px)",
          fontWeight: 900, letterSpacing: "0.2em", color: "#fff", marginBottom: 12,
        }}>SELECT YOUR TIER</h2>
        <p style={{
          textAlign: "center", color: "#475569", marginBottom: 56,
          letterSpacing: "0.1em", fontSize: 12, fontFamily: "system-ui, sans-serif",
        }}>Fixed USDT pricing — pay in BTC, ETH, SOL, or with card/fiat in your currency</p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 20, alignItems: "stretch",
        }}>
          {PLANS.map(plan => (
            <PlanCard key={plan.id} plan={plan} onSelect={() => setSelectedPlan(plan)} />
          ))}
        </div>
      </section>

      <footer style={{
        borderTop: "1px solid rgba(99,102,241,0.1)", padding: "32px 24px",
        textAlign: "center", background: "rgba(0,0,0,0.5)",
      }}>
        <div style={{ fontSize: 10, color: "#1e293b", letterSpacing: "0.05em" }}>
          © 2024 Axxon OS. All rights reserved.
        </div>
      </footer>

      {selectedPlan && (
        <PaymentModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} onGetStarted={() => {}} />
      )}

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
    </div>
  );
}

function PlanCard({ plan, onSelect }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        background: hovered
          ? `linear-gradient(145deg, ${plan.color}35 0%, ${plan.color}18 40%, rgba(20,20,50,0.85) 100%)`
          : `linear-gradient(145deg, ${plan.color}22 0%, ${plan.color}0e 50%, rgba(10,10,30,0.92) 100%)`,
        backdropFilter: "blur(40px)",
        WebkitBackdropFilter: "blur(40px)",
        border: `1px solid ${hovered ? plan.color + "90" : plan.color + "55"}`,
        borderRadius: 20, padding: "32px 24px",
        display: "flex", flexDirection: "column",
        boxShadow: hovered
          ? `0 0 80px ${plan.color}45, 0 20px 60px rgba(0,0,0,0.7), inset 0 1px 0 ${plan.color}70, inset 0 0 40px ${plan.color}08`
          : `0 0 50px ${plan.color}20, 0 8px 40px rgba(0,0,0,0.6), inset 0 1px 0 ${plan.color}35`,
        transform: hovered ? "translateY(-8px)" : "translateY(0)",
        transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", inset: 0, borderRadius: 20, pointerEvents: "none",
        background: `linear-gradient(135deg, ${plan.color}12 0%, transparent 40%, ${plan.color}08 100%)`,
        opacity: hovered ? 1 : 0.5, transition: "opacity 0.3s",
      }} />
      <div style={{
        position: "absolute", top: 0, left: "20%", right: "20%", height: 1,
        background: `linear-gradient(90deg, transparent, ${plan.color}cc, transparent)`,
      }} />

      {plan.featured && (
        <div style={{
          position: "absolute", top: -13, left: "50%", transform: "translateX(-50%)",
          background: `linear-gradient(135deg, ${plan.color}, ${plan.color}bb)`,
          borderRadius: 999, padding: "4px 16px",
          fontSize: 9, letterSpacing: "0.25em", color: "#000", fontWeight: 900, whiteSpace: "nowrap",
          boxShadow: `0 0 20px ${plan.color}80`,
        }}>★ MOST POPULAR</div>
      )}

      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.3em", color: plan.color, marginBottom: 8, textShadow: `0 0 16px ${plan.color}` }}>◆ {plan.name}</div>
        <div style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 900, color: "#fff", letterSpacing: "-0.02em", marginBottom: 2, textShadow: `0 0 30px ${plan.color}80` }}>
          ${plan.price.toLocaleString()}
        </div>
        <div style={{ fontSize: 10, color: `${plan.color}bb`, letterSpacing: "0.15em", marginBottom: 16 }}>USDT</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 24 }}>
          {[
            { icon: "⏱", val: plan.duration },
            { icon: "💬", val: `${plan.messages} msgs` },
            { icon: "🤖", val: `${plan.bots} bots` },
          ].map(({ icon, val }) => (
            <div key={val} style={{
              background: `linear-gradient(135deg, ${plan.color}18, ${plan.color}08)`,
              backdropFilter: "blur(10px)",
              border: `1px solid ${plan.color}30`,
              borderRadius: 8, padding: "6px 12px", fontSize: 10,
              color: "#cbd5e1", fontFamily: "system-ui, sans-serif",
            }}>{icon} {val}</div>
          ))}
        </div>

        <ul style={{ listStyle: "none", flex: 1, marginBottom: 28 }}>
          {plan.features.map(f => (
            <li key={f} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 0", borderBottom: `1px solid ${plan.color}15`,
              fontSize: 11, color: "#cbd5e1", fontFamily: "system-ui, sans-serif",
            }}>
              <span style={{ color: plan.color, fontSize: 9, textShadow: `0 0 8px ${plan.color}` }}>◆</span>{f}
            </li>
          ))}
        </ul>

        <button
          onClick={onSelect}
          style={{
            width: "100%", padding: "14px 0", marginTop: "auto",
            background: `linear-gradient(135deg, ${plan.color}ee, ${plan.color}99)`,
            border: `1px solid ${plan.color}60`,
            borderRadius: 10, color: "#fff",
            fontSize: 11, fontWeight: 900, letterSpacing: "0.25em",
            fontFamily: "'Orbitron', monospace", cursor: "pointer",
            transition: "all 0.2s ease",
            boxShadow: `0 4px 24px ${plan.color}55, inset 0 1px 0 ${plan.color}80`,
            textShadow: "0 1px 4px rgba(0,0,0,0.5)",
          }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 8px 32px ${plan.color}80`; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow = `0 4px 24px ${plan.color}55, inset 0 1px 0 ${plan.color}80`; e.currentTarget.style.transform = "translateY(0)"; }}
        >
          CHOOSE PLAN
        </button>
      </div>
    </div>
  );
}

const ghostBtn = {
  background: "transparent", border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 8, color: "#94a3b8", fontSize: 10, fontWeight: 700,
  letterSpacing: "0.2em", fontFamily: "'Orbitron', monospace",
  padding: "9px 20px", cursor: "pointer", transition: "all 0.2s",
};
