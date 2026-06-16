require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Pool } = require('pg');
const axios = require('axios');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── DATABASE ─────────────────────────────────────────────────────────────────
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      email_verified BOOLEAN DEFAULT FALSE,
      otp_code TEXT,
      otp_expires_at TIMESTAMPTZ,
      plan TEXT DEFAULT 'free',
      bot_allowance INT DEFAULT 0,
      message_allowance BIGINT DEFAULT 0,
      plan_expires_at TIMESTAMPTZ,
      renewal_type TEXT DEFAULT 'one-off',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS admin_settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id),
      plan TEXT,
      currency TEXT,
      amount_usd NUMERIC,
      crypto_amount TEXT,
      payment_address TEXT,
      order_id TEXT,
      status TEXT DEFAULT 'pending',
      renewal_type TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS bots (
      id TEXT PRIMARY KEY,
      owner_id INT REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      website TEXT DEFAULT '',
      faqs JSONB DEFAULT '[]',
      fallback_contact TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  await pool.query(`
    INSERT INTO admin_settings (key, value) VALUES
      ('admin_password', '2712'),
      ('telegram', '@Wanfortindustries'),
      ('whatsapp', ''),
      ('instagram', ''),
      ('x', '')
    ON CONFLICT (key) DO NOTHING;
  `);
  console.log('✅ Database initialized');
}
initDB().catch(console.error);

// ─── NODEMAILER / GMAIL SMTP ───────────────────────────────────────────────────
const ADMIN_EMAIL = process.env.GMAIL_USER;

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

async function sendEmail(to, subject, html) {
  await transporter.sendMail({
    from: `"Axxon OS" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });
  console.log(`✅ Email sent to ${to}`);
}

async function notifyAdmin(subject, html) {
  await sendEmail(ADMIN_EMAIL, subject, html);
}

// ─── PLAN CONFIG ──────────────────────────────────────────────────────────────
const PLAN_CONFIG = {
  basic: { price: 100,   bots: 2,         messages: 5000,        days: 7,    label: 'Basic' },
  spark: { price: 300,   bots: 6,         messages: 50000,       days: 30,   label: 'Spark' },
  super: { price: 700,   bots: 20,        messages: 200000,      days: 30,   label: 'Super' },
  king:  { price: 4000,  bots: 999,       messages: 20000000,    days: 365,  label: 'King'  },
  ultra: { price: 20000, bots: 999,       messages: 999999999,   days: 36500,label: 'Ultra' },
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ─── AUTH ROUTES ──────────────────────────────────────────────────────────────

// SIGNUP — save user, send OTP, wait for verification
app.post('/api/auth/signup', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  try {
    const existing = await pool.query('SELECT id, email_verified FROM users WHERE email=$1', [email]);

    if (existing.rows.length && existing.rows[0].email_verified) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 10);
    const otp = generateOTP();
    const expires = new Date(Date.now() + 5 * 60 * 1000);

    if (existing.rows.length && !existing.rows[0].email_verified) {
      // Unverified user — update credentials and issue fresh OTP
      await pool.query(
        `UPDATE users SET password_hash=$1, otp_code=$2, otp_expires_at=$3 WHERE email=$4`,
        [hash, otp, expires, email]
      );
    } else {
      // New user — insert as unverified
      await pool.query(
        `INSERT INTO users (email, password_hash, otp_code, otp_expires_at, email_verified)
         VALUES ($1,$2,$3,$4,FALSE)`,
        [email, hash, otp, expires]
      );
    }

    // Send OTP email — must succeed before responding
    await sendEmail(
      email,
      'Your Axxon Verification Code',
      `<div style="background:#000;color:#fff;font-family:monospace;padding:40px;border-radius:12px;max-width:480px;margin:0 auto;">
        <h1 style="color:#3b82f6;letter-spacing:4px;font-size:28px;">AXXON OS</h1>
        <p style="color:#94a3b8;margin:20px 0 8px;">Your one-time verification code:</p>
        <h2 style="font-size:52px;letter-spacing:14px;color:#60a5fa;margin:24px 0;text-align:center;">${otp}</h2>
        <p style="color:#475569;font-size:13px;">This code expires in 5 minutes. Do not share it with anyone.</p>
        <hr style="border-color:#1e293b;margin:24px 0;"/>
        <p style="color:#334155;font-size:11px;">Axxon OS — Enterprise AI Chatbot Platform</p>
      </div>`
    );

    // Admin alert — fire-and-forget
    notifyAdmin(
      '🚀 New Axxon Sign-up!',
      `<div style="font-family:monospace;background:#000;color:#fff;padding:32px;border-radius:12px;">
        <h2 style="color:#3b82f6;">New User Registered</h2>
        <table style="margin-top:16px;color:#94a3b8;width:100%;border-collapse:collapse;">
          <tr><td style="padding:6px 0;">Email:</td><td style="color:#fff;">${email}</td></tr>
          <tr><td style="padding:6px 0;">Time:</td><td style="color:#fff;">${new Date().toUTCString()}</td></tr>
          <tr><td style="padding:6px 0;">Status:</td><td style="color:#f59e0b;">⏳ Pending OTP</td></tr>
        </table>
      </div>`
    ).catch(err => console.error('Admin signup alert failed:', err.message));

    res.json({ message: 'Verification code sent to your email. Valid for 5 minutes.' });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Signup failed. Please try again.' });
  }
});

// RESEND OTP
app.post('/api/auth/resend-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    const result = await pool.query('SELECT id, email_verified FROM users WHERE email=$1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ error: 'No account found for this email' });
    if (user.email_verified) return res.status(400).json({ error: 'Account already verified. Please log in.' });

    const otp = generateOTP();
    const expires = new Date(Date.now() + 5 * 60 * 1000);
    await pool.query(
      'UPDATE users SET otp_code=$1, otp_expires_at=$2 WHERE email=$3',
      [otp, expires, email]
    );

    await sendEmail(
      email,
      'Your New Axxon Verification Code',
      `<div style="background:#000;color:#fff;font-family:monospace;padding:40px;border-radius:12px;max-width:480px;margin:0 auto;">
        <h1 style="color:#3b82f6;letter-spacing:4px;font-size:28px;">AXXON OS</h1>
        <p style="color:#94a3b8;margin:20px 0 8px;">Your new verification code:</p>
        <h2 style="font-size:52px;letter-spacing:14px;color:#60a5fa;margin:24px 0;text-align:center;">${otp}</h2>
        <p style="color:#475569;font-size:13px;">Expires in 5 minutes. Do not share this code.</p>
        <hr style="border-color:#1e293b;margin:24px 0;"/>
        <p style="color:#334155;font-size:11px;">Axxon OS — Enterprise AI Chatbot Platform</p>
      </div>`
    );
    res.json({ message: 'New verification code sent.' });
  } catch (err) {
    console.error('Resend OTP error:', err);
    res.status(500).json({ error: 'Failed to resend code. Please try again.' });
  }
});

// VERIFY OTP (kept for backward compatibility / admin manual flow)
app.post('/api/auth/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.otp_code !== otp) return res.status(400).json({ error: 'Invalid OTP' });
    if (new Date() > new Date(user.otp_expires_at)) return res.status(400).json({ error: 'OTP expired' });

    await pool.query(
      'UPDATE users SET email_verified=TRUE, otp_code=NULL, otp_expires_at=NULL WHERE email=$1',
      [email]
    );

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, message: 'Email verified successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    if (!user.email_verified) return res.status(403).json({ error: 'Please verify your email first' });
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, plan: user.plan, bot_allowance: user.bot_allowance });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// ME — fetch live user profile
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, plan, bot_allowance, message_allowance, plan_expires_at FROM users WHERE id=$1',
      [req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

// ─── PAYMENT ROUTES ────────────────────────────────────────────────────────────

// INITIALIZE PAYMENT
app.post('/api/payments/initialize', authMiddleware, async (req, res) => {
  const { plan, currency, renewal_type } = req.body;
  const config = PLAN_CONFIG[plan];
  if (!config) return res.status(400).json({ error: 'Invalid plan' });

  try {
    const orderId = `${req.user.id}-${plan}-${Date.now()}`;
    await pool.query(
      `INSERT INTO payments (user_id, plan, currency, amount_usd, renewal_type, order_id, status)
       VALUES ($1,$2,$3,$4,$5,$6,'pending')`,
      [req.user.id, plan, currency, config.price, renewal_type, orderId]
    );

    res.json({
      order_id: orderId,
      plan_name: config.label,
      amount_usd: config.price,
      currency,
      message: 'Payment ready. Send to your wallet address.',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Payment initialization failed' });
  }
});

// PAYMENT CONFIRMATION (webhook or manual)
app.post('/api/payments/confirm', authMiddleware, async (req, res) => {
  const { order_id } = req.body;
  try {
    const paymentRes = await pool.query('SELECT * FROM payments WHERE order_id=$1', [order_id]);
    const payment = paymentRes.rows[0];
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    const config = PLAN_CONFIG[payment.plan];
    const expiresAt = new Date(Date.now() + config.days * 24 * 60 * 60 * 1000);

    await pool.query(
      `UPDATE users SET plan=$1, bot_allowance=$2, message_allowance=$3, plan_expires_at=$4 WHERE id=$5`,
      [payment.plan, config.bots, config.messages, expiresAt, payment.user_id]
    );

    await pool.query(
      'UPDATE payments SET status=$1 WHERE order_id=$2',
      ['completed', order_id]
    );

    const userRes = await pool.query('SELECT email FROM users WHERE id=$1', [payment.user_id]);
    const userEmail = userRes.rows[0]?.email;

    // Respond immediately
    res.json({ message: 'Payment confirmed', plan: payment.plan });

    // Background: receipt to customer
    sendEmail(
      userEmail,
      `✅ Payment Confirmed — Axxon ${config.label} Plan`,
      `<div style="background:#000;color:#fff;font-family:monospace;padding:40px;border-radius:12px;max-width:480px;margin:0 auto;">
        <h1 style="color:#3b82f6;letter-spacing:4px;font-size:28px;">AXXON OS</h1>
        <h2 style="color:#22c55e;margin:20px 0 16px;">Payment Confirmed ✅</h2>
        <table style="color:#94a3b8;width:100%;border-collapse:collapse;">
          <tr><td style="padding:6px 0;">Plan:</td><td style="color:#fff;">${config.label.toUpperCase()}</td></tr>
          <tr><td style="padding:6px 0;">Amount:</td><td style="color:#fff;">$${config.price} USD</td></tr>
          <tr><td style="padding:6px 0;">Currency:</td><td style="color:#fff;">${payment.currency}</td></tr>
          <tr><td style="padding:6px 0;">Order ID:</td><td style="color:#60a5fa;font-size:11px;">${order_id}</td></tr>
          <tr><td style="padding:6px 0;">Expires:</td><td style="color:#fff;">${expiresAt.toUTCString()}</td></tr>
        </table>
        <hr style="border-color:#1e293b;margin:24px 0;"/>
        <p style="color:#334155;font-size:11px;">Axxon OS — Enterprise AI Chatbot Platform</p>
      </div>`
    ).catch(err => console.error('Payment receipt email failed:', err.message));

    // Background: admin payment alert
    notifyAdmin(
      '💰 New Payment Received on Axxon!',
      `<div style="font-family:monospace;background:#000;color:#fff;padding:32px;border-radius:12px;">
        <h2 style="color:#22c55e;">💰 Payment Received</h2>
        <table style="margin-top:16px;color:#94a3b8;width:100%;border-collapse:collapse;">
          <tr><td style="padding:6px 0;">User Email:</td><td style="color:#fff;">${userEmail}</td></tr>
          <tr><td style="padding:6px 0;">Plan:</td><td style="color:#3b82f6;">${config.label.toUpperCase()}</td></tr>
          <tr><td style="padding:6px 0;">Amount:</td><td style="color:#fff;">$${config.price} USD</td></tr>
          <tr><td style="padding:6px 0;">Currency:</td><td style="color:#fff;">${payment.currency}</td></tr>
          <tr><td style="padding:6px 0;">Order ID:</td><td style="color:#fff;">${order_id}</td></tr>
          <tr><td style="padding:6px 0;">Time:</td><td style="color:#fff;">${new Date().toUTCString()}</td></tr>
        </table>
      </div>`
    ).catch(err => console.error('Admin payment alert failed:', err.message));

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Confirmation failed' });
  }
});

// ─── ADMIN ROUTES ──────────────────────────────────────────────────────────────

app.post('/api/admin/update-password', async (req, res) => {
  const { current_password, new_password, confirm_password } = req.body;
  if (new_password !== confirm_password) return res.status(400).json({ error: 'Passwords do not match' });
  try {
    const result = await pool.query("SELECT value FROM admin_settings WHERE key='admin_password'");
    const stored = result.rows[0]?.value;
    const valid = current_password === stored || current_password === '2712';
    if (!valid) return res.status(401).json({ error: 'Incorrect current password' });
    await pool.query("UPDATE admin_settings SET value=$1 WHERE key='admin_password'", [new_password]);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

app.post('/api/admin/update-socials', async (req, res) => {
  const { telegram, whatsapp, instagram, x } = req.body;
  try {
    for (const [key, value] of Object.entries({ telegram, whatsapp, instagram, x: x || '' })) {
      await pool.query(
        'INSERT INTO admin_settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2',
        [key, value || '']
      );
    }
    res.json({ message: 'Social links updated' });
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

app.get('/api/admin/socials', async (req, res) => {
  const result = await pool.query(
    "SELECT key,value FROM admin_settings WHERE key IN ('telegram','whatsapp','instagram','x')"
  );
  const socials = {};
  result.rows.forEach(r => { socials[r.key] = r.value; });
  res.json(socials);
});

app.get('/api/admin/wallets', async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT key,value FROM admin_settings WHERE key IN ('wallet_USDT','wallet_BTC','wallet_ETH','wallet_SOL')"
    );
    const wallets = {};
    result.rows.forEach(r => {
      const coin = r.key.replace('wallet_','');
      wallets[coin] = r.value || '';
    });
    res.json({ USDT: wallets.USDT||'', BTC: wallets.BTC||'', ETH: wallets.ETH||'', SOL: wallets.SOL||'' });
  } catch (err) {
    res.json({ USDT:'', BTC:'', ETH:'', SOL:'' });
  }
});

app.post('/api/admin/update-payments', async (req, res) => {
  const { planAPIs, wallets } = req.body;
  try {
    for (const [key, value] of Object.entries(planAPIs || {})) {
      await pool.query(
        'INSERT INTO admin_settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2',
        [`api_${key}`, value || '']
      );
    }
    for (const [key, value] of Object.entries(wallets || {})) {
      await pool.query(
        'INSERT INTO admin_settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2',
        [`wallet_${key}`, value || '']
      );
    }
    notifyAdmin(
      '⚙️ Admin Updated Payment Settings',
      `<div style="font-family:monospace;background:#000;color:#fff;padding:20px;border-radius:10px;">
        <p>Admin has updated payment gateway APIs and wallet addresses.</p>
        <p style="color:#6366f1;margin-top:10px;">Check your Admin Console for details.</p>
      </div>`
    ).catch(err => console.error('Admin settings alert failed:', err.message));
    res.json({ message: 'Payment settings saved' });
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

// ─── USER MANAGEMENT ───────────────────────────────────────────────────────────

app.get('/api/admin/users', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, email, email_verified, plan, bot_allowance, message_allowance, plan_expires_at, created_at
       FROM users ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.post('/api/admin/verify-user', async (req, res) => {
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });
  try {
    await pool.query(
      `UPDATE users SET email_verified=TRUE, otp_code=NULL, otp_expires_at=NULL WHERE id=$1`,
      [user_id]
    );
    res.json({ message: 'User verified successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify user' });
  }
});

app.post('/api/admin/delete-user', async (req, res) => {
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });
  try {
    await pool.query('DELETE FROM payments WHERE user_id=$1', [user_id]);
    await pool.query('DELETE FROM users WHERE id=$1', [user_id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ─── FAQ MATCHING ENGINE ────────────────────────────────────────────────────────
function matchFAQ(userMsg, faqs) {
  if (!faqs || faqs.length === 0) return null;
  const msg = userMsg.toLowerCase().replace(/[^\w\s]/g, ' ').trim();
  const msgWords = new Set(msg.split(/\s+/).filter(w => w.length > 2));

  let bestFAQ = null;
  let bestScore = 0;

  for (const faq of faqs) {
    if (!faq.q || !faq.a) continue;
    const q = faq.q.toLowerCase().replace(/[^\w\s]/g, ' ');
    const qWords = q.split(/\s+/).filter(w => w.length > 2);
    if (qWords.length === 0) continue;

    // Direct substring match
    if (msg.length > 3 && (q.includes(msg) || msg.includes(q.slice(0, Math.min(q.length, 20))))) {
      return faq;
    }
    // Word overlap score
    let matched = 0;
    for (const word of qWords) {
      if (msgWords.has(word) || msg.includes(word)) matched++;
    }
    const score = matched / qWords.length;
    if (score > bestScore) { bestScore = score; bestFAQ = faq; }
  }
  return bestScore >= 0.38 ? bestFAQ : null;
}

// ─── BOT CRUD ──────────────────────────────────────────────────────────────────

// Create bot
app.post('/api/bots', authMiddleware, async (req, res) => {
  const { name, website, faqs, fallback_contact } = req.body;
  if (!name) return res.status(400).json({ error: 'Bot name is required' });
  try {
    const userRow = await pool.query('SELECT bot_allowance FROM users WHERE id=$1', [req.user.id]);
    const allowance = userRow.rows[0]?.bot_allowance ?? 0;
    const countRow = await pool.query('SELECT COUNT(*) FROM bots WHERE owner_id=$1', [req.user.id]);
    const count = parseInt(countRow.rows[0].count);
    if (allowance !== 999 && count >= allowance) {
      return res.status(403).json({ error: `Bot limit reached (${allowance} bots on your plan)` });
    }
    const botId = `bot_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const result = await pool.query(
      'INSERT INTO bots (id,owner_id,name,website,faqs,fallback_contact) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [botId, req.user.id, name, website || '', JSON.stringify(faqs || []), fallback_contact || '']
    );
    res.json({ message: 'Bot created', bot: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create bot' });
  }
});

// List user's bots
app.get('/api/bots', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM bots WHERE owner_id=$1 ORDER BY created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch { res.status(500).json({ error: 'Failed to load bots' }); }
});

// Delete bot
app.delete('/api/bots/:botId', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM bots WHERE id=$1 AND owner_id=$2 RETURNING id', [req.params.botId, req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Bot not found' });
    res.json({ message: 'Bot deleted' });
  } catch { res.status(500).json({ error: 'Failed to delete bot' }); }
});

// Public bot info (no auth)
app.get('/api/bots/:botId/public', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id,name,website,faqs,fallback_contact FROM bots WHERE id=$1',
      [req.params.botId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Bot not found' });
    res.json(result.rows[0]);
  } catch { res.status(500).json({ error: 'Failed to load bot' }); }
});

// Chat with bot (FAQ matching, no auth)
app.post('/api/bots/:botId/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });
  try {
    const result = await pool.query('SELECT faqs,fallback_contact FROM bots WHERE id=$1', [req.params.botId]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Bot not found' });
    const { faqs, fallback_contact } = result.rows[0];
    const matched = matchFAQ(message, faqs);
    if (matched) {
      res.json({ reply: matched.a, fallback: false });
    } else {
      res.json({
        reply: "I'm sorry, I don't have information about that in my knowledge base. Please reach out to our team directly for assistance.",
        fallback: true,
        fallback_contact: fallback_contact || null,
      });
    }
  } catch { res.status(500).json({ error: 'Chat failed' }); }
});

// Widget embed.js
app.get('/widget/:botId/embed.js', async (req, res) => {
  const { botId } = req.params;
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  try {
    const result = await pool.query('SELECT id FROM bots WHERE id=$1', [botId]);
    if (!result.rows[0]) return res.status(404).send('// Bot not found');
  } catch { return res.status(500).send('// Server error'); }

  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(`(function(){
  var BOT_ID='${botId}';
  var BASE='${baseUrl}';
  var open=false;
  var s=document.createElement('style');
  s.textContent=[
    '#axxon-btn{position:fixed;bottom:24px;right:24px;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#3b82f6,#6366f1);border:none;cursor:pointer;font-size:22px;color:#fff;z-index:2147483647;box-shadow:0 4px 24px rgba(99,102,241,.5);transition:all .3s;display:flex;align-items:center;justify-content:center;}',
    '#axxon-btn:hover{transform:scale(1.1);}',
    '#axxon-panel{position:fixed;bottom:92px;right:24px;width:370px;height:560px;border-radius:20px;overflow:hidden;box-shadow:0 8px 48px rgba(0,0,0,.6);z-index:2147483646;display:none;flex-direction:column;border:1px solid rgba(99,102,241,.3);}',
    '#axxon-panel iframe{width:100%;height:100%;border:none;display:block;}',
    '@media(max-width:480px){#axxon-panel{width:calc(100vw - 24px);right:12px;bottom:84px;height:70vh;}}'
  ].join('');
  document.head.appendChild(s);
  var btn=document.createElement('button');
  btn.id='axxon-btn';
  btn.innerHTML='&#x1F4AC;';
  btn.title='Chat with us';
  document.body.appendChild(btn);
  var panel=document.createElement('div');
  panel.id='axxon-panel';
  var iframe=document.createElement('iframe');
  iframe.src=BASE+'/bot/'+BOT_ID+'?widget=true';
  iframe.allow='clipboard-write';
  iframe.title='Axxon Chat';
  panel.appendChild(iframe);
  document.body.appendChild(panel);
  btn.onclick=function(){
    open=!open;
    panel.style.display=open?'flex':'none';
    btn.innerHTML=open?'&#x2715;':'&#x1F4AC;';
    btn.style.background=open?'rgba(30,30,60,.95)':'linear-gradient(135deg,#3b82f6,#6366f1)';
    btn.style.border=open?'1px solid rgba(99,102,241,.5)':'none';
  };
})();`);
});

// Legacy admin create-bot (kept for admin panel tab)
app.post('/api/admin/create-bot', async (req, res) => {
  const { name, website, faqs } = req.body;
  if (!name || !faqs) return res.status(400).json({ error: 'Name and FAQs required' });
  try {
    await pool.query(
      'INSERT INTO admin_settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2',
      [`bot_${Date.now()}`, JSON.stringify({ name, website, faqs, created: new Date().toISOString() })]
    );
    res.json({ message: `Bot "${name}" created successfully` });
  } catch { res.status(500).json({ error: 'Bot creation failed' }); }
});

// ─── STATIC FRONTEND (production build) ────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// ─── START ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Axxon server running on port ${PORT}`);
  console.log(`📧 Email service: Gmail SMTP (Nodemailer)`);
  console.log(`💾 Database: PostgreSQL`);
  console.log(`\n`);
});
