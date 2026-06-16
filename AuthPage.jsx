import { useState } from "react";

const API = "";

export default function AuthPage({ onLogin, onBack }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [step, setStep] = useState("form");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function handleSubmit() {
    setError(""); setInfo(""); setLoading(true);
    try {
      if (mode === "signup") {
        const res = await fetch(`${API}/api/auth/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setInfo("Verification code sent to your email. Valid for 5 minutes.");
        setStep("otp");
      } else {
        const res = await fetch(`${API}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        onLogin(data.token, data.plan, data.bot_allowance);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleOTP() {
    setError(""); setLoading(true);
    const code = otp.join("");
    try {
      const res = await fetch(`${API}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onLogin(data.token, "free", 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError(""); setInfo(""); setResending(true);
    try {
      const res = await fetch(`${API}/api/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOtp(["", "", "", "", "", ""]);
      setInfo("New code sent. Check your inbox.");
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  }

  function handleOtpChange(val, idx) {
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) {
      document.getElementById(`otp-${idx + 1}`)?.focus();
    }
  }

  function handleOtpKey(e, idx) {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus();
    }
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#000",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Orbitron', monospace", padding: 24,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: "20%", left: "20%", width: 500, height: 500,
        background: "radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)",
        borderRadius: "50%", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "10%", right: "15%", width: 350, height: 350,
        background: "radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)",
        borderRadius: "50%", pointerEvents: "none" }} />

      <div style={{
        width: "100%", maxWidth: 440,
        background: "rgba(10,10,20,0.9)",
        backdropFilter: "blur(24px)",
        border: "1px solid rgba(99,102,241,0.2)",
        borderRadius: 20, padding: "44px 40px",
        boxShadow: "0 0 60px rgba(99,102,241,0.15)",
        position: "relative", zIndex: 1,
      }}>
        <button onClick={onBack} style={{
          background: "none", border: "none", color: "#475569",
          fontSize: 11, letterSpacing: "0.2em", cursor: "pointer",
          marginBottom: 28, padding: 0, fontFamily: "'Orbitron', monospace",
        }}>
          ← BACK
        </button>

        <div style={{
          fontSize: 24, fontWeight: 900, letterSpacing: "0.2em",
          background: "linear-gradient(135deg, #3b82f6, #6366f1)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          backgroundClip: "text", marginBottom: 8,
          filter: "drop-shadow(0 0 12px rgba(99,102,241,0.5))",
        }}>
          AXXON
        </div>

        {step === "form" ? (
          <>
            <div style={{ display: "flex", gap: 0, marginBottom: 32,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 4,
            }}>
              {["login", "signup"].map(m => (
                <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
                  flex: 1, padding: "10px 0",
                  background: mode === m ? "linear-gradient(135deg, #3b82f6, #6366f1)" : "transparent",
                  border: "none", borderRadius: 8,
                  color: mode === m ? "#fff" : "#475569",
                  fontSize: 10, fontWeight: 700, letterSpacing: "0.2em",
                  fontFamily: "'Orbitron', monospace", cursor: "pointer", transition: "all 0.2s",
                }}>
                  {m.toUpperCase()}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>EMAIL ADDRESS</label>
              <input
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={labelStyle}>PASSWORD</label>
              <input
                type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={inputStyle}
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
              />
            </div>

            {error && <div style={errorStyle}>{error}</div>}
            {info && <div style={infoStyle}>{info}</div>}

            <button onClick={handleSubmit} disabled={loading} style={submitBtn}>
              {loading ? "PROCESSING..." : mode === "login" ? "ACCESS SYSTEM" : "CREATE ACCOUNT"}
            </button>
          </>
        ) : (
          <>
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 56, height: 56, borderRadius: "50%",
                background: "rgba(99,102,241,0.15)",
                border: "1px solid rgba(99,102,241,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 20px", fontSize: 22,
              }}>
                ✉
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 900, color: "#fff", marginBottom: 8, letterSpacing: "0.1em" }}>
                VERIFY YOUR EMAIL
              </h3>
              <p style={{
                fontSize: 12, color: "#475569", fontFamily: "system-ui",
                marginBottom: 32, lineHeight: 1.6,
              }}>
                Enter the 6-digit code sent to<br />
                <span style={{ color: "#6366f1" }}>{email}</span>
                <br />
                <span style={{ fontSize: 10, marginTop: 8, display: "block" }}>Code expires in 5 minutes</span>
              </p>

              <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 28 }}>
                {otp.map((digit, i) => (
                  <input
                    key={i} id={`otp-${i}`}
                    type="text" inputMode="numeric"
                    maxLength={1} value={digit}
                    onChange={e => handleOtpChange(e.target.value, i)}
                    onKeyDown={e => handleOtpKey(e, i)}
                    style={{
                      width: 48, height: 56,
                      background: "rgba(255,255,255,0.04)",
                      border: digit ? "1px solid rgba(99,102,241,0.7)" : "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 10, color: "#fff", fontSize: 22, fontWeight: 700,
                      textAlign: "center", fontFamily: "'Orbitron', monospace",
                      outline: "none", transition: "border-color 0.2s",
                      boxShadow: digit ? "0 0 12px rgba(99,102,241,0.3)" : "none",
                    }}
                  />
                ))}
              </div>

              {error && <div style={{ ...errorStyle, textAlign: "left", marginBottom: 16 }}>{error}</div>}
              {info && <div style={{ ...infoStyle, textAlign: "left", marginBottom: 16 }}>{info}</div>}

              <button
                onClick={handleOTP}
                disabled={loading || otp.join("").length < 6}
                style={{ ...submitBtn, opacity: (loading || otp.join("").length < 6) ? 0.5 : 1 }}
              >
                {loading ? "VERIFYING..." : "VERIFY & ACTIVATE"}
              </button>

              {/* Resend Code button */}
              <button
                onClick={handleResend}
                disabled={resending}
                style={{
                  background: "none", border: "1px solid rgba(99,102,241,0.25)",
                  borderRadius: 8, color: resending ? "#334155" : "#6366f1",
                  fontSize: 10, letterSpacing: "0.15em", cursor: resending ? "default" : "pointer",
                  marginTop: 12, fontFamily: "'Orbitron', monospace",
                  padding: "10px 0", width: "100%",
                  transition: "all 0.2s",
                }}
              >
                {resending ? "SENDING..." : "↺ RESEND CODE"}
              </button>

              <button
                onClick={() => { setStep("form"); setOtp(["","","","","",""]); setError(""); setInfo(""); }}
                style={{
                  background: "none", border: "none", color: "#475569",
                  fontSize: 10, letterSpacing: "0.15em", cursor: "pointer",
                  marginTop: 12, fontFamily: "'Orbitron', monospace",
                }}
              >
                ← CHANGE EMAIL
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        input::placeholder { color: #334155; }
        input:focus { outline: none; border-color: rgba(99,102,241,0.6) !important;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.1) !important; }
      `}</style>
    </div>
  );
}

const labelStyle = {
  display: "block", fontSize: 9, letterSpacing: "0.25em",
  color: "#475569", marginBottom: 8,
};
const inputStyle = {
  width: "100%", background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10,
  color: "#fff", fontSize: 13, padding: "13px 16px",
  fontFamily: "system-ui", transition: "all 0.2s",
};
const submitBtn = {
  width: "100%", padding: "15px 0",
  background: "linear-gradient(135deg, #3b82f6, #6366f1)",
  border: "none", borderRadius: 10,
  color: "#fff", fontSize: 12, fontWeight: 700,
  letterSpacing: "0.25em", fontFamily: "'Orbitron', monospace",
  cursor: "pointer", boxShadow: "0 4px 24px rgba(99,102,241,0.35)",
  transition: "all 0.2s",
};
const errorStyle = {
  background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
  borderRadius: 8, padding: "10px 14px", marginBottom: 16,
  fontSize: 12, color: "#f87171", fontFamily: "system-ui",
};
const infoStyle = {
  background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.25)",
  borderRadius: 8, padding: "10px 14px", marginBottom: 16,
  fontSize: 12, color: "#4ade80", fontFamily: "system-ui",
};
