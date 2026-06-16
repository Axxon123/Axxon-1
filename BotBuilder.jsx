import { useState, useEffect } from "react";

const API = "";

export default function BotBuilder({ token, botAllowance }) {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list"); // "list" | "create"
  const [copied, setCopied] = useState({});

  // Create form state
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [fallback, setFallback] = useState("");
  const [faqs, setFaqs] = useState([{ q: "", a: "" }]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [newBot, setNewBot] = useState(null);

  const baseUrl = typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.host}`
    : "";

  useEffect(() => { loadBots(); }, []);

  async function loadBots() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/bots`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setBots(Array.isArray(data) ? data : []);
    } catch { setBots([]); }
    setLoading(false);
  }

  function addFAQ() {
    setFaqs(f => [...f, { q: "", a: "" }]);
  }

  function removeFAQ(i) {
    setFaqs(f => f.filter((_, idx) => idx !== i));
  }

  function updateFAQ(i, field, val) {
    setFaqs(f => f.map((row, idx) => idx === i ? { ...row, [field]: val } : row));
  }

  async function handleSave() {
    setMsg({ text: "", ok: false });
    if (!name.trim()) return setMsg({ text: "Bot name is required", ok: false });
    const validFaqs = faqs.filter(f => f.q.trim() && f.a.trim());
    if (validFaqs.length === 0) return setMsg({ text: "Add at least one complete FAQ", ok: false });
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/bots`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: name.trim(), website: website.trim(), faqs: validFaqs, fallback_contact: fallback.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewBot(data.bot);
        setMsg({ text: "Bot created successfully!", ok: true });
        loadBots();
      } else {
        setMsg({ text: data.error || "Failed to create bot", ok: false });
      }
    } catch { setMsg({ text: "Request failed", ok: false }); }
    setSaving(false);
  }

  async function handleDelete(botId) {
    if (!window.confirm("Delete this bot? This cannot be undone.")) return;
    try {
      await fetch(`${API}/api/bots/${botId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      loadBots();
    } catch {}
  }

  function copyText(key, text) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(c => ({ ...c, [key]: true }));
      setTimeout(() => setCopied(c => ({ ...c, [key]: false })), 2000);
    });
  }

  function resetForm() {
    setName(""); setWebsite(""); setFallback("");
    setFaqs([{ q: "", a: "" }]);
    setMsg({ text: "", ok: false }); setNewBot(null);
    setView("list");
  }

  const canCreate = botAllowance === 999 || bots.length < botAllowance;

  // ── LIST VIEW ──
  if (view === "list") {
    return (
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.2em", color: "#fff" }}>🤖 MY CHATBOTS</div>
            <div style={{ fontSize: 10, color: "#475569", marginTop: 4, letterSpacing: "0.1em" }}>
              {bots.length} / {botAllowance === 999 ? "∞" : botAllowance} bots used
            </div>
          </div>
          {canCreate && (
            <button onClick={() => setView("create")} style={primaryBtn}>
              + CREATE BOT
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ color: "#475569", fontSize: 12, fontFamily: "system-ui", padding: "32px 0", textAlign: "center" }}>
            Loading bots...
          </div>
        ) : bots.length === 0 ? (
          <div style={{
            background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(99,102,241,0.25)",
            borderRadius: 16, padding: "48px 32px", textAlign: "center",
          }}>
            <div style={{ fontSize: 36, marginBottom: 16 }}>🤖</div>
            <div style={{ fontSize: 12, color: "#475569", fontFamily: "system-ui", lineHeight: 1.7 }}>
              No bots yet. Create your first chatbot to get started.
            </div>
            {canCreate && (
              <button onClick={() => setView("create")} style={{ ...primaryBtn, marginTop: 20 }}>
                CREATE MY FIRST BOT
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {bots.map(bot => {
              const botUrl = `${baseUrl}/bot/${bot.id}`;
              const embedSnippet = `<script src="${baseUrl}/widget/${bot.id}/embed.js"></script>`;
              return (
                <div key={bot.id} style={{
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(99,102,241,0.2)",
                  borderRadius: 16, padding: "24px 28px",
                }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", letterSpacing: "0.05em", marginBottom: 4 }}>
                        {bot.name}
                      </div>
                      <div style={{ fontSize: 10, color: "#475569", letterSpacing: "0.1em" }}>
                        {Array.isArray(bot.faqs) ? bot.faqs.length : 0} FAQs
                        {bot.website && <span style={{ marginLeft: 12 }}>🌐 {bot.website}</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <a href={botUrl} target="_blank" rel="noreferrer" style={{
                        ...ghostBtn, textDecoration: "none", fontSize: 9, padding: "8px 14px",
                      }}>
                        🔗 OPEN
                      </a>
                      <button onClick={() => handleDelete(bot.id)} style={{
                        ...ghostBtn, fontSize: 9, padding: "8px 14px",
                        borderColor: "rgba(239,68,68,0.3)", color: "#f87171",
                      }}>
                        🗑 DELETE
                      </button>
                    </div>
                  </div>

                  {/* Public URL */}
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 9, color: "#475569", letterSpacing: "0.2em", marginBottom: 6 }}>
                      PUBLIC BOT LINK
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={snippetBox}>{botUrl}</div>
                      <button onClick={() => copyText(`url_${bot.id}`, botUrl)} style={copyBtn}>
                        {copied[`url_${bot.id}`] ? "✓" : "COPY"}
                      </button>
                    </div>
                  </div>

                  {/* Embed snippet */}
                  <div>
                    <div style={{ fontSize: 9, color: "#475569", letterSpacing: "0.2em", marginBottom: 6 }}>
                      EMBED SNIPPET — paste into your website's HTML
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ ...snippetBox, fontFamily: "monospace", fontSize: 11, color: "#a5b4fc" }}>
                        {embedSnippet}
                      </div>
                      <button onClick={() => copyText(`embed_${bot.id}`, embedSnippet)} style={copyBtn}>
                        {copied[`embed_${bot.id}`] ? "✓" : "COPY"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ── CREATE VIEW ──
  return (
    <div>
      <button onClick={resetForm} style={{ ...ghostBtn, marginBottom: 24, fontSize: 10 }}>← BACK TO BOTS</button>

      {/* Success panel */}
      {newBot && (
        <div style={{
          background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.3)",
          borderRadius: 16, padding: "24px 28px", marginBottom: 24,
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#4ade80", letterSpacing: "0.15em", marginBottom: 16 }}>
            ✓ BOT CREATED SUCCESSFULLY
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 9, color: "#475569", letterSpacing: "0.2em", marginBottom: 6 }}>PUBLIC BOT LINK</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={snippetBox}>{baseUrl}/bot/{newBot.id}</div>
              <button onClick={() => copyText("new_url", `${baseUrl}/bot/${newBot.id}`)} style={copyBtn}>
                {copied["new_url"] ? "✓" : "COPY"}
              </button>
            </div>
          </div>
          <div>
            <div style={{ fontSize: 9, color: "#475569", letterSpacing: "0.2em", marginBottom: 6 }}>EMBED SNIPPET</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ ...snippetBox, fontFamily: "monospace", fontSize: 11, color: "#a5b4fc" }}>
                {`<script src="${baseUrl}/widget/${newBot.id}/embed.js"></script>`}
              </div>
              <button onClick={() => copyText("new_embed", `<script src="${baseUrl}/widget/${newBot.id}/embed.js"></script>`)} style={copyBtn}>
                {copied["new_embed"] ? "✓" : "COPY"}
              </button>
            </div>
          </div>
          <button onClick={resetForm} style={{ ...primaryBtn, marginTop: 16, fontSize: 10 }}>
            VIEW ALL BOTS
          </button>
        </div>
      )}

      <div style={card}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.2em", color: "#fff", marginBottom: 24 }}>
          ⚙️ BOT CONFIGURATION
        </div>

        <div style={{ display: "grid", gap: 16, marginBottom: 28 }}>
          <div>
            <label style={labelStyle}>BOT NAME *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Support Bot" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>WEBSITE URL (optional)</label>
            <input value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://your-website.com" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>FALLBACK CONTACT LINK</label>
            <input
              value={fallback}
              onChange={e => setFallback(e.target.value)}
              placeholder="https://wa.me/1234567890  or  mailto:you@email.com  or  +1234567890"
              style={inputStyle}
            />
            <div style={{ fontSize: 10, color: "#334155", marginTop: 6, fontFamily: "system-ui" }}>
              When the bot can't answer, users see a button linking here
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", color: "#94a3b8", marginBottom: 16 }}>
            FAQ TRAINING DATA
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            {faqs.map((faq, i) => (
              <div key={i} style={{
                background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)",
                borderRadius: 12, padding: "20px 20px 16px",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: "#6366f1", fontWeight: 700, letterSpacing: "0.2em" }}>
                    FAQ #{i + 1}
                  </div>
                  {faqs.length > 1 && (
                    <button onClick={() => removeFAQ(i)} style={{
                      background: "none", border: "none", color: "#475569",
                      cursor: "pointer", fontSize: 12, padding: "2px 6px",
                    }}>✕</button>
                  )}
                </div>
                <div style={{ display: "grid", gap: 10 }}>
                  <div>
                    <label style={{ ...labelStyle, color: "#6366f1" }}>QUESTION</label>
                    <input
                      value={faq.q}
                      onChange={e => updateFAQ(i, "q", e.target.value)}
                      placeholder="e.g. What are your business hours?"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ ...labelStyle, color: "#22c55e" }}>ANSWER</label>
                    <textarea
                      value={faq.a}
                      onChange={e => updateFAQ(i, "a", e.target.value)}
                      placeholder="e.g. We are open Monday to Friday, 9am – 6pm."
                      style={{ ...inputStyle, height: 80, resize: "vertical", fontFamily: "system-ui", lineHeight: 1.6 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button onClick={addFAQ} style={{
            marginTop: 14, background: "transparent",
            border: "1px dashed rgba(99,102,241,0.4)", borderRadius: 10,
            color: "#6366f1", fontSize: 10, fontWeight: 700, letterSpacing: "0.2em",
            fontFamily: "'Orbitron', monospace", padding: "12px 0", width: "100%",
            cursor: "pointer", transition: "all 0.2s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(99,102,241,0.08)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            + ADD NEW FAQ
          </button>
        </div>

        {msg.text && (
          <div style={{
            padding: "12px 16px", borderRadius: 10, marginBottom: 16,
            background: msg.ok ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)",
            border: `1px solid ${msg.ok ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
            color: msg.ok ? "#4ade80" : "#f87171",
            fontSize: 12, fontFamily: "system-ui",
          }}>{msg.text}</div>
        )}

        <button onClick={handleSave} disabled={saving} style={{ ...primaryBtn, opacity: saving ? 0.6 : 1 }}>
          {saving ? "SAVING..." : "SAVE & GENERATE BOT"}
        </button>
      </div>
    </div>
  );
}

const card = {
  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 16, padding: "28px 28px",
};
const labelStyle = {
  display: "block", fontSize: 9, letterSpacing: "0.25em", color: "#475569", marginBottom: 8,
};
const inputStyle = {
  width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10, color: "#fff", fontSize: 13, padding: "12px 16px",
  fontFamily: "system-ui, sans-serif", transition: "all 0.2s", boxSizing: "border-box",
};
const primaryBtn = {
  padding: "13px 24px", background: "linear-gradient(135deg, #3b82f6, #6366f1)",
  border: "none", borderRadius: 10, color: "#fff", fontSize: 11, fontWeight: 700,
  letterSpacing: "0.2em", fontFamily: "'Orbitron', monospace", cursor: "pointer",
  boxShadow: "0 4px 20px rgba(99,102,241,0.3)", transition: "all 0.2s",
};
const ghostBtn = {
  background: "transparent", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 8, color: "#475569", fontSize: 10, fontWeight: 700,
  letterSpacing: "0.2em", fontFamily: "'Orbitron', monospace",
  padding: "10px 18px", cursor: "pointer", transition: "all 0.2s",
};
const copyBtn = {
  background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)",
  borderRadius: 8, color: "#a5b4fc", fontSize: 9, fontWeight: 700,
  letterSpacing: "0.15em", fontFamily: "'Orbitron', monospace",
  padding: "8px 14px", cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
};
const snippetBox = {
  flex: 1, background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 8, padding: "10px 14px", fontSize: 12,
  color: "#94a3b8", fontFamily: "system-ui", overflowX: "auto",
  whiteSpace: "nowrap",
};
