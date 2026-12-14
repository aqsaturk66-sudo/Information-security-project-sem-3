// server/app.ts
import express from "express";
import cors from "cors";

// server/db.ts
import { DatabaseSync } from "node:sqlite";
import path from "path";
import bcrypt from "bcryptjs";
var isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
function resolveDbFile() {
  if (process.env.DB_PATH) {
    return path.resolve(process.env.DB_PATH);
  }
  if (isServerless) {
    return path.join("/tmp", "phishshield.db");
  }
  return path.resolve(process.cwd(), "phishshield.db");
}
function createDatabase() {
  const dbFile = resolveDbFile();
  try {
    const instance = new DatabaseSync(dbFile);
    instance.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    return {
      db: instance,
      storageMode: isServerless ? "SQLite 3 (Serverless /tmp)" : "SQLite 3 (ACID WAL)"
    };
  } catch (err) {
    console.warn(`[PhishShield DB] Failed to open SQLite at ${dbFile}, falling back to in-memory SQLite:`, err);
    const memoryInstance = new DatabaseSync(":memory:");
    memoryInstance.exec("PRAGMA foreign_keys = ON;");
    return {
      db: memoryInstance,
      storageMode: "SQLite 3 (In-Memory Fallback)"
    };
  }
}
var dbInit = createDatabase();
var db = dbInit.db;
var dbStorageMode = dbInit.storageMode;
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    email_verified INTEGER DEFAULT 0,
    verification_token TEXT,
    reset_token TEXT,
    reset_token_expires INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS scans (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    scan_type TEXT NOT NULL,
    input_summary TEXT NOT NULL,
    target_normalized TEXT,
    risk_level TEXT NOT NULL,
    risk_score INTEGER NOT NULL,
    findings_json TEXT NOT NULL,
    recommendations_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS security_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    timestamp TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
  CREATE INDEX IF NOT EXISTS idx_scans_user_created ON scans (user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_events_user ON security_events (user_id, timestamp DESC);
`);
function initializeSeedData() {
  const userCountStmt = db.prepare("SELECT COUNT(*) as count FROM users");
  const userCountResult = userCountStmt.get();
  if (userCountResult.count === 0) {
    const salt = bcrypt.genSaltSync(10);
    const demoPasswordHash = bcrypt.hashSync("Password@123", salt);
    const now = /* @__PURE__ */ new Date();
    const demoUserId = "usr_demo_cyber_analyst_01";
    const insertUser = db.prepare(`
      INSERT INTO users (id, email, display_name, password_hash, email_verified, created_at, updated_at)
      VALUES (?, ?, ?, ?, 1, ?, ?)
    `);
    insertUser.run(
      demoUserId,
      "demo@phishshield.security",
      "Cyber Defense Lead",
      demoPasswordHash,
      now.toISOString(),
      now.toISOString()
    );
    const userEmail = "aqsaturk66@gmail.com";
    const userSeedId = "usr_primary_admin_02";
    insertUser.run(
      userSeedId,
      userEmail,
      "Security Operations Manager",
      demoPasswordHash,
      now.toISOString(),
      now.toISOString()
    );
    const insertScan = db.prepare(`
      INSERT INTO scans (id, user_id, scan_type, input_summary, target_normalized, risk_level, risk_score, findings_json, recommendations_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertScan.run(
      "scn_url_sample_01",
      demoUserId,
      "url",
      "https://paypal-account-verify.xyz/update-login",
      "https://paypal-account-verify.xyz/update-login",
      "HIGH",
      85,
      JSON.stringify([
        {
          id: "FIND-IMPERSONATION-PAYPAL",
          ruleId: "BRAND_IMPERSONATION_SUBDOMAIN",
          title: 'Brand Impersonation Detected: Target "PayPal"',
          severity: "CRITICAL",
          description: 'The hostname contains the trademarked name "PayPal", but the actual registered domain is "paypal-account-verify.xyz", which is NOT affiliated with paypal.com.',
          evidence: "paypal-account-verify.xyz",
          recommendation: "Never type credentials here. Go to official paypal.com directly."
        },
        {
          id: "FIND-SUSPICIOUS-TLD",
          ruleId: "HIGH_ABUSE_TLD",
          title: "High-Abuse Top-Level Domain Detected (.xyz)",
          severity: "HIGH",
          description: "The top-level domain .xyz is frequently registered for disposable phishing landing sites.",
          evidence: "TLD: .xyz",
          recommendation: "Treat this address with extreme suspicion."
        }
      ]),
      JSON.stringify([
        "DO NOT enter usernames, passwords, phone numbers, or credit card information.",
        "Do NOT download or open any attachments.",
        "Report this URL to abuse@paypal.com."
      ]),
      new Date(Date.now() - 36e5 * 2).toISOString()
    );
    insertScan.run(
      "scn_email_sample_02",
      demoUserId,
      "email",
      'Subject: "Urgent: Geek Squad Auto-Renewal Charge $499.00"',
      null,
      "HIGH",
      80,
      JSON.stringify([
        {
          id: "RULE-PAYMENT-BEC",
          ruleId: "FINANCIAL_WIRE_OR_INVOICE_LURE",
          title: "Financial Lure: Unsolicited Invoices, Wire Transfers or Gift Cards",
          severity: "HIGH",
          description: "The email claims you will be charged hundreds of dollars for a subscription renewal.",
          recommendation: "Do not call telephone numbers provided inside suspicious emails."
        },
        {
          id: "RULE-URGENCY-FEAR",
          ruleId: "PSYCHOLOGICAL_URGENCY_PRESSURE",
          title: "High-Urgency Coercive Language & Artificial Deadlines",
          severity: "HIGH",
          description: "Urgent ultimatums designed to induce panic.",
          recommendation: "Check your official bank portal directly."
        }
      ]),
      JSON.stringify([
        "Do NOT reply to this email or communicate with the sender.",
        "Do NOT call phone numbers printed in the message.",
        "Report this message as Phishing in your email client."
      ]),
      new Date(Date.now() - 36e5 * 5).toISOString()
    );
    insertScan.run(
      "scn_url_sample_03",
      demoUserId,
      "url",
      "https://github.com/torvalds/linux",
      "https://github.com/torvalds/linux",
      "LOW",
      0,
      JSON.stringify([
        {
          id: "FIND-HTTPS",
          ruleId: "HTTPS_AVAILABLE",
          title: "HTTPS Protocol Enabled (TLS/SSL)",
          severity: "INFO",
          description: "The connection uses HTTPS encryption.",
          recommendation: "Remember that SSL certificates encrypt traffic in transit."
        }
      ]),
      JSON.stringify([
        "No high-severity indicators were identified.",
        "Remember that PhishShield provides static risk assessments."
      ]),
      new Date(Date.now() - 36e5 * 12).toISOString()
    );
    insertScan.run(
      "scn_url_sample_11",
      userSeedId,
      "url",
      "https://apple-id-verify.support-device.top/login",
      "https://apple-id-verify.support-device.top/login",
      "HIGH",
      90,
      JSON.stringify([
        {
          id: "FIND-IMPERSONATION-APPLE",
          ruleId: "BRAND_IMPERSONATION_SUBDOMAIN",
          title: 'Brand Impersonation Detected: Target "Apple"',
          severity: "CRITICAL",
          description: "The hostname claims to be Apple but is hosted on disposable domain support-device.top.",
          evidence: "support-device.top",
          recommendation: "Do not enter Apple ID credentials."
        }
      ]),
      JSON.stringify(["Never enter your Apple ID password here."]),
      new Date(Date.now() - 36e5 * 3).toISOString()
    );
    insertScan.run(
      "scn_email_sample_12",
      userSeedId,
      "email",
      'Subject: "Microsoft 365: 7 Pending Emails Kept on Hold"',
      null,
      "HIGH",
      75,
      JSON.stringify([
        {
          id: "RULE-URGENCY-FEAR",
          ruleId: "PSYCHOLOGICAL_URGENCY_PRESSURE",
          title: "High-Urgency Coercive Language",
          severity: "HIGH",
          description: "Threatens that pending emails will be deleted unless logged in.",
          recommendation: "Log into portal.office.com directly."
        }
      ]),
      JSON.stringify(["Do not click the release messages button."]),
      new Date(Date.now() - 36e5 * 8).toISOString()
    );
    insertScan.run(
      "scn_url_sample_13",
      userSeedId,
      "url",
      "https://cloudflare.com/learning/security/what-is-phishing/",
      "https://cloudflare.com/learning/security/what-is-phishing/",
      "LOW",
      0,
      JSON.stringify([
        {
          id: "FIND-HTTPS",
          ruleId: "HTTPS_AVAILABLE",
          title: "HTTPS Protocol Enabled (TLS/SSL)",
          severity: "INFO",
          description: "Legitimate encrypted connection.",
          recommendation: "Safe browsing practice."
        }
      ]),
      JSON.stringify(["Legitimate educational resource."]),
      new Date(Date.now() - 36e5 * 20).toISOString()
    );
    const insertEvent = db.prepare(`
      INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertEvent.run(
      "evt_seed_01",
      demoUserId,
      "USER_REGISTERED",
      "127.0.0.1",
      "PhishShield Agent",
      now.toISOString()
    );
    insertEvent.run(
      "evt_seed_02",
      demoUserId,
      "EMAIL_VERIFIED",
      "127.0.0.1",
      "PhishShield Agent",
      now.toISOString()
    );
    insertEvent.run(
      "evt_seed_03",
      userSeedId,
      "USER_REGISTERED",
      "127.0.0.1",
      "PhishShield Agent",
      now.toISOString()
    );
  }
}

// server/routes/authRoutes.ts
import { Router } from "express";

// server/auth.ts
import bcrypt2 from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
var JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
var TOKEN_EXPIRY = "7d";
function validatePasswordStrength(password) {
  const checks = {
    length: (password || "").length >= 8,
    hasUppercase: /[A-Z]/.test(password || ""),
    hasLowercase: /[a-z]/.test(password || ""),
    hasNumber: /[0-9]/.test(password || ""),
    hasSpecial: /[^A-Za-z0-9]/.test(password || "")
  };
  let score = 0;
  if (checks.length) score += 20;
  if ((password || "").length >= 12) score += 10;
  if (checks.hasUppercase) score += 20;
  if (checks.hasLowercase) score += 10;
  if (checks.hasNumber) score += 20;
  if (checks.hasSpecial) score += 20;
  const valid = checks.length && checks.hasUppercase && checks.hasLowercase && checks.hasNumber;
  let message;
  if (!checks.length) {
    message = "Password must be at least 8 characters long.";
  } else if (!checks.hasUppercase) {
    message = "Password must include at least one uppercase letter (A-Z).";
  } else if (!checks.hasLowercase) {
    message = "Password must include at least one lowercase letter (a-z).";
  } else if (!checks.hasNumber) {
    message = "Password must include at least one number (0-9).";
  }
  return { valid, score: Math.min(100, score), message, checks };
}
async function hashPassword(plainText) {
  const salt = await bcrypt2.genSalt(10);
  return bcrypt2.hash(plainText, salt);
}
async function comparePassword(plainText, hash) {
  return bcrypt2.compare(plainText, hash);
}
function generateAuthToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      emailVerified: user.emailVerified
    },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
}
function generateCryptoToken() {
  return crypto.randomBytes(32).toString("hex");
}
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  if (!token) {
    res.status(401).json({
      error: "Authentication required. Missing Bearer token.",
      code: "AUTH_TOKEN_MISSING"
    });
    return;
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({
      error: "Invalid, forged, or expired session token. Please sign in again.",
      code: "AUTH_TOKEN_INVALID"
    });
  }
}
function optionalAuth(req, _res, next) {
  const authHeader = req.headers["authorization"];
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch {
    }
  }
  next();
}

// server/routes/authRoutes.ts
var authRouter = Router();
authRouter.post("/register", async (req, res) => {
  try {
    const { email, password, confirmPassword, displayName, termsAccepted } = req.body;
    if (!termsAccepted) {
      res.status(400).json({ error: "You must accept the PhishShield Security & Privacy Terms." });
      return;
    }
    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    if (!displayName || typeof displayName !== "string" || displayName.trim().length < 2) {
      res.status(400).json({ error: "Full name must be at least 2 characters." });
      return;
    }
    if (!password || password !== confirmPassword) {
      res.status(400).json({ error: "Passwords do not match." });
      return;
    }
    const passwordCheck = validatePasswordStrength(password);
    if (!passwordCheck.valid) {
      res.status(400).json({ error: passwordCheck.message || "Password does not meet cybersecurity requirements." });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(normalizedEmail);
    if (existing) {
      res.status(409).json({ error: "An account with this email address already exists." });
      return;
    }
    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const passwordHash = await hashPassword(password);
    const verificationToken = generateCryptoToken();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const insertUser = db.prepare(`
      INSERT INTO users (id, email, display_name, password_hash, email_verified, verification_token, created_at, updated_at)
      VALUES (?, ?, ?, ?, 0, ?, ?, ?)
    `);
    insertUser.run(
      userId,
      normalizedEmail,
      displayName.trim(),
      passwordHash,
      verificationToken,
      now,
      now
    );
    const logEvent = db.prepare(`
      INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    logEvent.run(
      `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      "USER_REGISTERED",
      req.ip || "127.0.0.1",
      req.get("user-agent") || "Unknown",
      now
    );
    const userPayload = {
      id: userId,
      email: normalizedEmail,
      displayName: displayName.trim(),
      emailVerified: false
    };
    const token = generateAuthToken(userPayload);
    res.status(201).json({
      message: "Account created successfully. Please verify your email.",
      token,
      user: {
        ...userPayload,
        createdAt: now
      },
      verificationToken
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ error: "An error occurred during account registration. Please try again." });
  }
});
authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }
    const normalizedEmail = (email || "").trim().toLowerCase();
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(normalizedEmail);
    if (!user) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    const match = await comparePassword(password, user.password_hash);
    if (!match) {
      const logEvent2 = db.prepare(`
        INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      logEvent2.run(
        `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        user.id,
        "LOGIN_FAILED",
        req.ip || "127.0.0.1",
        req.get("user-agent") || "Unknown",
        (/* @__PURE__ */ new Date()).toISOString()
      );
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    const logEvent = db.prepare(`
      INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    logEvent.run(
      `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      user.id,
      "LOGIN_SUCCESS",
      req.ip || "127.0.0.1",
      req.get("user-agent") || "Unknown",
      (/* @__PURE__ */ new Date()).toISOString()
    );
    const userPayload = {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      emailVerified: Boolean(user.email_verified)
    };
    const token = generateAuthToken(userPayload);
    res.json({
      message: "Authentication successful.",
      token,
      user: {
        ...userPayload,
        createdAt: user.created_at
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "An unexpected authentication error occurred." });
  }
});
authRouter.get("/me", authenticateToken, (req, res) => {
  try {
    const user = db.prepare("SELECT id, email, display_name, email_verified, created_at FROM users WHERE id = ?").get(req.user.id);
    if (!user) {
      res.status(404).json({ error: "User profile not found." });
      return;
    }
    res.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        emailVerified: Boolean(user.email_verified),
        createdAt: user.created_at
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve profile." });
  }
});
authRouter.post("/verify-email", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    db.prepare("UPDATE users SET email_verified = 1, updated_at = ? WHERE id = ?").run(now, userId);
    db.prepare(`
      INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      "EMAIL_VERIFIED",
      req.ip || "127.0.0.1",
      req.get("user-agent") || "Unknown",
      now
    );
    res.json({
      message: "Email address verified successfully.",
      emailVerified: true
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to verify email address." });
  }
});
authRouter.post("/forgot-password", (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ error: "Email address is required." });
      return;
    }
    const normalizedEmail = (email || "").trim().toLowerCase();
    const user = db.prepare("SELECT id FROM users WHERE email = ?").get(normalizedEmail);
    let resetToken;
    if (user) {
      resetToken = generateCryptoToken();
      const expiresAt = Date.now() + 36e5;
      db.prepare("UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?").run(resetToken, expiresAt, user.id);
      db.prepare(`
        INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        user.id,
        "PASSWORD_RESET_REQUESTED",
        req.ip || "127.0.0.1",
        req.get("user-agent") || "Unknown",
        (/* @__PURE__ */ new Date()).toISOString()
      );
    }
    res.json({
      message: "If an account exists with this email address, a password reset link has been dispatched.",
      // Provide demo reset token for offline demonstration ease
      demoResetToken: resetToken
    });
  } catch (err) {
    res.status(500).json({ error: "Password recovery service unavailable." });
  }
});
authRouter.post("/reset-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      res.status(400).json({ error: "Reset token and new password are required." });
      return;
    }
    const passwordCheck = validatePasswordStrength(newPassword);
    if (!passwordCheck.valid) {
      res.status(400).json({ error: passwordCheck.message || "Password does not meet complexity standards." });
      return;
    }
    const user = db.prepare("SELECT id, reset_token_expires FROM users WHERE reset_token = ?").get(token);
    if (!user || user.reset_token_expires < Date.now()) {
      res.status(400).json({ error: "This password reset link is invalid or has expired. Please request a new one." });
      return;
    }
    const passwordHash = await hashPassword(newPassword);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    db.prepare("UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL, updated_at = ? WHERE id = ?").run(passwordHash, now, user.id);
    db.prepare(`
      INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      user.id,
      "PASSWORD_RESET_COMPLETED",
      req.ip || "127.0.0.1",
      req.get("user-agent") || "Unknown",
      now
    );
    res.json({ message: "Password has been reset successfully. You may now sign in with your new password." });
  } catch (err) {
    res.status(500).json({ error: "Failed to complete password reset." });
  }
});

// server/routes/analyzeRoutes.ts
import { Router as Router2 } from "express";

// src/detection/urlAnalyzer.ts
var HIGH_ABUSE_TLDS = /* @__PURE__ */ new Set([
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "top",
  "xyz",
  "work",
  "click",
  "buzz",
  "fit",
  "surf",
  "monster",
  "quest",
  "rest",
  "cc",
  "ru",
  "su",
  "icu"
]);
var URL_SHORTENERS = /* @__PURE__ */ new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "cutt.ly",
  "buff.ly",
  "rb.gy",
  "shorte.st",
  "bc.vc",
  "adf.ly",
  "bl.ink"
]);
var MONITORED_BRANDS = [
  { name: "PayPal", pattern: /paypal/i, legitDomain: "paypal.com" },
  { name: "Google", pattern: /google/i, legitDomain: "google.com" },
  { name: "Microsoft", pattern: /microsoft|office365|onedrive|outlook/i, legitDomain: "microsoft.com" },
  { name: "Apple", pattern: /apple|icloud/i, legitDomain: "apple.com" },
  { name: "Amazon", pattern: /amazon|prime/i, legitDomain: "amazon.com" },
  { name: "Netflix", pattern: /netflix/i, legitDomain: "netflix.com" },
  { name: "Facebook/Meta", pattern: /facebook|instagram|whatsapp/i, legitDomain: "meta.com" },
  { name: "Chase Bank", pattern: /chase/i, legitDomain: "chase.com" },
  { name: "Wells Fargo", pattern: /wellsfargo/i, legitDomain: "wellsfargo.com" },
  { name: "Bank of America", pattern: /bankofamerica/i, legitDomain: "bankofamerica.com" },
  { name: "Binance", pattern: /binance/i, legitDomain: "binance.com" },
  { name: "Coinbase", pattern: /coinbase/i, legitDomain: "coinbase.com" },
  { name: "Dropbox", pattern: /dropbox/i, legitDomain: "dropbox.com" },
  { name: "DocuSign", pattern: /docusign/i, legitDomain: "docusign.com" }
];
var SUSPICIOUS_KEYWORDS = [
  "verify",
  "verification",
  "login",
  "signin",
  "sign-in",
  "log-in",
  "account",
  "security",
  "secure",
  "banking",
  "update",
  "wallet",
  "recover",
  "confirm",
  "authentication",
  "authenticate",
  "billing",
  "password",
  "credential",
  "unlock",
  "urgent",
  "suspend"
];
function calculateEntropy(str) {
  if (!str) return 0;
  const frequencies = {};
  for (const char of str) {
    frequencies[char] = (frequencies[char] || 0) + 1;
  }
  let entropy = 0;
  const len = str.length;
  for (const char in frequencies) {
    const p = frequencies[char] / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}
function levenshteinDistance(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          // substitution
          matrix[i][j - 1] + 1,
          // insertion
          matrix[i - 1][j] + 1
          // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
}
function isInternalOrPrivateHost(hostname) {
  const cleanHost = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (cleanHost === "localhost" || cleanHost === "127.0.0.1" || cleanHost === "::1" || cleanHost === "0.0.0.0" || cleanHost === "metadata.google.internal" || cleanHost === "169.254.169.254") {
    return true;
  }
  const ipv4Match = cleanHost.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [_, a, b] = ipv4Match.map(Number);
    if (a === 10) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
  }
  return false;
}
function analyzeUrl(rawInput) {
  const trimmed = (rawInput || "").trim();
  if (!trimmed) {
    throw new Error("Please provide a URL to analyze.");
  }
  let normalizedUrl = trimmed;
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    if (/^[a-zA-Z0-9+-.]+:\/\//i.test(normalizedUrl)) {
    } else {
      normalizedUrl = `http://${normalizedUrl}`;
    }
  }
  let parsed;
  try {
    parsed = new URL(normalizedUrl);
  } catch (err) {
    throw new Error("Invalid URL format. Please verify the URL structure.");
  }
  const hostname = parsed.hostname.toLowerCase();
  const protocol = parsed.protocol.toLowerCase();
  const pathname = parsed.pathname;
  const search = parsed.search;
  const port = parsed.port;
  const fullHref = parsed.href;
  if (isInternalOrPrivateHost(hostname)) {
    throw new Error("Security restriction: Analysis of localhost, internal, loopback, and cloud metadata addresses is forbidden.");
  }
  const findings = [];
  const recommendations = [];
  let penaltyPoints = 0;
  if (protocol === "http:") {
    penaltyPoints += 20;
    findings.push({
      id: "FIND-HTTP",
      ruleId: "INSECURE_PROTOCOL",
      title: "Unencrypted Insecure HTTP Protocol Used",
      severity: "HIGH",
      description: "The URL uses standard HTTP rather than encrypted HTTPS. Data transmitted to this website is unencrypted and susceptible to eavesdropping or man-in-the-middle manipulation.",
      evidence: `Protocol: ${protocol}`,
      recommendation: "Do not enter passwords, payment cards, or sensitive data on unencrypted HTTP pages."
    });
  } else if (protocol === "https:") {
    findings.push({
      id: "FIND-HTTPS",
      ruleId: "HTTPS_AVAILABLE",
      title: "HTTPS Protocol Enabled (TLS/SSL)",
      severity: "INFO",
      description: "The connection uses HTTPS encryption. Important caveat: over 80% of modern phishing websites also deploy free HTTPS certificates. HTTPS alone does NOT verify site trustworthiness.",
      evidence: `Protocol: ${protocol}`,
      recommendation: "Remember that SSL certificates only encrypt traffic in transit; they do not authenticate the moral legitimacy of the website owner."
    });
  }
  const isIpv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(hostname);
  const isIpv6 = hostname.includes(":");
  if (isIpv4 || isIpv6) {
    penaltyPoints += 45;
    findings.push({
      id: "FIND-IP-HOST",
      ruleId: "RAW_IP_HOSTNAME",
      title: "Raw IP Address Instead of Registered Domain Name",
      severity: "CRITICAL",
      description: "Legitimate consumer and enterprise services use registered brand domain names. Using a direct IP address bypasses domain reputation systems and is a very strong indicator of cyber threat infrastructure.",
      evidence: `Host: ${hostname}`,
      recommendation: "Avoid visiting raw IP addresses unless explicitly intended for authorized internal administrative operations."
    });
  }
  if (rawInput.includes("@")) {
    penaltyPoints += 60;
    findings.push({
      id: "FIND-AT-SYMBOL",
      ruleId: "AUTHORITY_SPOOF_AT_SYMBOL",
      title: "Deceptive Authentication Authority Symbol (@) Detected",
      severity: "CRITICAL",
      description: 'In URL syntax, text before the "@" character is treated as user credentials and discarded by browsers, routing you directly to whatever host appears after the "@". Attackers use this to trick users (e.g., "paypal.com@attacker-site.com").',
      evidence: 'Contains "@" symbol in URL authority',
      recommendation: "Do not open this URL. It is actively attempting to spoof a legitimate brand identity."
    });
  }
  if (URL_SHORTENERS.has(hostname)) {
    penaltyPoints += 25;
    findings.push({
      id: "FIND-SHORTENER",
      ruleId: "URL_SHORTENER_DETECTED",
      title: "URL Shortening / Redirection Service Detected",
      severity: "MEDIUM",
      description: `The URL utilizes a public link shortener (${hostname}). Attackers frequently leverage shortening services to conceal malicious landing domains from security filters and users.`,
      evidence: `Domain: ${hostname}`,
      recommendation: "Use a link expander tool or request the full destination URL before navigating to shortened links."
    });
  }
  const hostParts = hostname.split(".");
  const tld = hostParts.length > 1 ? hostParts[hostParts.length - 1] : "";
  const secondLevelDomain = hostParts.length >= 2 ? hostParts.slice(-2).join(".") : hostname;
  if (HIGH_ABUSE_TLDS.has(tld)) {
    penaltyPoints += 25;
    findings.push({
      id: "FIND-SUSPICIOUS-TLD",
      ruleId: "HIGH_ABUSE_TLD",
      title: `High-Abuse Top-Level Domain Detected (.${tld})`,
      severity: "HIGH",
      description: `The top-level domain .${tld} is historically associated with disproportionately elevated volumes of disposable spam, malware staging, and phishing campaigns due to minimal registry oversight.`,
      evidence: `TLD: .${tld}`,
      recommendation: "Exercise heightened caution when dealing with unfamiliar or low-cost top-level domain extensions."
    });
  }
  if (hostParts.length > 4) {
    penaltyPoints += 20;
    findings.push({
      id: "FIND-EXCESSIVE-SUBDOMAINS",
      ruleId: "EXCESSIVE_SUBDOMAINS",
      title: `Excessive Subdomain Stacking (${hostParts.length - 2} levels)`,
      severity: "HIGH",
      description: 'The hostname contains an unusually deep tree of subdomains. Phishing kits frequently concatenate names like "login.secure.bank.verification.malicious.com" to push the true root domain off-screen on mobile devices.',
      evidence: `Hostname: ${hostname}`,
      recommendation: "Always read the domain from right-to-left to determine the true primary registered domain name."
    });
  }
  let brandImpersonated = null;
  for (const brand of MONITORED_BRANDS) {
    if (brand.pattern.test(hostname)) {
      if (!hostname.endsWith(brand.legitDomain)) {
        brandImpersonated = brand.name;
        penaltyPoints += 45;
        findings.push({
          id: `FIND-IMPERSONATION-${brand.name.toUpperCase().replace(/\W/g, "")}`,
          ruleId: "BRAND_IMPERSONATION_SUBDOMAIN",
          title: `Brand Impersonation Detected: Target "${brand.name}"`,
          severity: "CRITICAL",
          description: `The hostname contains the trademarked name "${brand.name}", but the actual registered domain is "${secondLevelDomain}", which is NOT affiliated with ${brand.legitDomain}. This is a textbook phishing structure.`,
          evidence: `Host: ${hostname} (Legitimate root: ${brand.legitDomain})`,
          recommendation: `Never provide credentials here. If you need ${brand.name}, manually type https://${brand.legitDomain} directly into your browser address bar.`
        });
        break;
      }
    }
  }
  if (!brandImpersonated && hostParts.length >= 2) {
    const sldName = hostParts[hostParts.length - 2];
    for (const brand of MONITORED_BRANDS) {
      const legitBrandName = brand.legitDomain.split(".")[0];
      const dist = levenshteinDistance(sldName, legitBrandName);
      if (dist === 1 || dist === 2 && sldName.length >= 6) {
        penaltyPoints += 40;
        findings.push({
          id: `FIND-TYPOSQUAT-${brand.name.toUpperCase().replace(/\W/g, "")}`,
          ruleId: "TYPOSQUATTING_DOMAIN",
          title: `Suspected Typosquatting Lookalike Domain (${brand.name})`,
          severity: "HIGH",
          description: `The domain "${sldName}" closely mimics the recognized brand "${legitBrandName}" (edit distance of ${dist}). Attackers register lookalike domains to deceive users who mistype or fail to spot subtle character swaps.`,
          evidence: `Domain: ${secondLevelDomain} (Similar to ${brand.legitDomain})`,
          recommendation: "Carefully verify character spelling. Bookmark trusted websites rather than following external links."
        });
        break;
      }
    }
  }
  if (hostname.includes("xn--")) {
    penaltyPoints += 35;
    findings.push({
      id: "FIND-PUNYCODE",
      ruleId: "PUNYCODE_HOMOGLYPH_ATTACK",
      title: "Punycode / Internationalized Domain Name Detected",
      severity: "HIGH",
      description: 'The domain starts with "xn--", signaling an Internationalized Domain Name (IDN). Attackers frequently exploit Cyrillic or Greek lookalike glyphs (e.g. Cyrillic "\u0430" instead of Latin "a") to create visually identical fraudulent URLs.',
      evidence: `Punycode host: ${hostname}`,
      recommendation: "Check the browser address bar for ASCII conversion to confirm the true alphabet used."
    });
  }
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    penaltyPoints += 20;
    findings.push({
      id: "FIND-HYPHENS",
      ruleId: "EXCESSIVE_HYPHENS",
      title: `Excessive Hyphens in Domain Name (${hyphenCount} found)`,
      severity: "MEDIUM",
      description: 'Legitimate established services rarely concatenate multiple hyphens in their primary domain name. Phishing URLs frequently use hyphen chains like "account-update-login-verify.com" to stitch fake security terms.',
      evidence: `Hostname: ${hostname}`,
      recommendation: "Inspect why the domain requires numerous hyphens to describe its identity."
    });
  }
  const fullLength = fullHref.length;
  if (fullLength > 120) {
    penaltyPoints += 20;
    findings.push({
      id: "FIND-EXTREME-LENGTH",
      ruleId: "ABNORMAL_URL_LENGTH",
      title: `Abnormally Long URL Structure (${fullLength} characters)`,
      severity: "MEDIUM",
      description: "The URL exceeds 120 characters in length. Excessively long URLs are routinely used by cybercriminals to bury malicious domains or append token tracking parameters that disguise the true payload destination.",
      evidence: `Length: ${fullLength} characters`,
      recommendation: "Review query parameters for suspicious redirect targets or base64-encoded strings."
    });
  } else if (fullLength > 75) {
    penaltyPoints += 10;
  }
  const fullSearchAndPath = `${hostname}${pathname}${search}`.toLowerCase();
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => fullSearchAndPath.includes(kw));
  if (matchedKeywords.length >= 2) {
    const penalty = Math.min(30, matchedKeywords.length * 10);
    penaltyPoints += penalty;
    findings.push({
      id: "FIND-KEYWORDS",
      ruleId: "SENSITIVE_ACTION_KEYWORDS",
      title: `Multiple Credential/Urgency Keywords Detected (${matchedKeywords.slice(0, 4).join(", ")})`,
      severity: "HIGH",
      description: `The URL contains keywords strongly associated with credential harvesting and urgent account action: [${matchedKeywords.slice(0, 5).join(", ")}].`,
      evidence: `Keywords matched: ${matchedKeywords.join(", ")}`,
      recommendation: "If this page asks for your login credentials or 2FA code, do not enter them."
    });
  }
  if (port && port !== "80" && port !== "443") {
    penaltyPoints += 20;
    findings.push({
      id: "FIND-NONSTANDARD-PORT",
      ruleId: "NONSTANDARD_PORT",
      title: `Non-Standard Network Port Detected (:${port})`,
      severity: "MEDIUM",
      description: `The URL specifies a custom port :${port} rather than standard HTTP (80) or HTTPS (443). Phishing kits and command-and-control servers frequently run on non-standard ports to evade standard firewall egress filters.`,
      evidence: `Port: ${port}`,
      recommendation: "Verify why the service requires connection through a non-standard port."
    });
  }
  const dangerousExtensionMatch = pathname.match(/\.(pdf|doc|docx|xls|xlsx|jpg|png)\.(exe|scr|bat|cmd|vbs|js|msi|zip)$/i);
  if (dangerousExtensionMatch) {
    penaltyPoints += 45;
    findings.push({
      id: "FIND-DOUBLE-EXT",
      ruleId: "DOUBLE_FILE_EXTENSION",
      title: "Dangerous Double File Extension Payload In Path",
      severity: "CRITICAL",
      description: `The URL path references a file with a deceptive double extension (${dangerousExtensionMatch[0]}). This technique disguises an executable program as a harmless document or image.`,
      evidence: `Path: ${pathname}`,
      recommendation: "Do NOT download or execute any file originating from this path."
    });
  }
  const rootDomainName = hostParts.length >= 2 ? hostParts[hostParts.length - 2] : hostname;
  const entropy = calculateEntropy(rootDomainName);
  if (entropy > 3.8 && rootDomainName.length > 9) {
    penaltyPoints += 20;
    findings.push({
      id: "FIND-HIGH-ENTROPY",
      ruleId: "HIGH_DOMAIN_ENTROPY_DGA",
      title: "High Domain Randomness (Possible DGA / Disposable Staging)",
      severity: "MEDIUM",
      description: `The domain label "${rootDomainName}" demonstrates high mathematical randomness (entropy score: ${entropy.toFixed(2)}). Domain Generation Algorithms (DGAs) generate pseudo-random domain names for temporary botnet and phishing infrastructures.`,
      evidence: `Entropy: ${entropy.toFixed(2)} bits/char`,
      recommendation: "Exercise vigilance. Disposable domains are typically discarded within hours to days."
    });
  }
  if (/%[0-9a-fA-F]{2}/.test(rawInput)) {
    const hexMatches = (rawInput.match(/%[0-9a-fA-F]{2}/g) || []).length;
    if (hexMatches >= 3) {
      penaltyPoints += 15;
      findings.push({
        id: "FIND-HEX-ENCODED",
        ruleId: "URL_CHARACTER_OBFUSCATION",
        title: `Heavy Hex/URL Encoding Obfuscation (${hexMatches} sequences)`,
        severity: "MEDIUM",
        description: "The URL uses multiple percent-encoded hexadecimal sequences. While common in complex queries, attackers also use percent-encoding to mask suspicious keywords or redirection destinations from static inspection.",
        evidence: `Matches: ${hexMatches} encoded sequences`,
        recommendation: "Review the decoded representation of the link parameters before proceeding."
      });
    }
  }
  const finalRiskScore = Math.min(100, Math.max(0, penaltyPoints));
  let riskLevel = "LOW";
  if (finalRiskScore >= 60) {
    riskLevel = "HIGH";
  } else if (finalRiskScore >= 25) {
    riskLevel = "SUSPICIOUS";
  } else {
    riskLevel = "LOW";
  }
  if (riskLevel === "HIGH") {
    recommendations.push("DO NOT enter usernames, passwords, phone numbers, or credit card information.");
    recommendations.push("Do NOT download, open, or run any attachments or files downloaded from this destination.");
    recommendations.push("If you already entered credentials, immediately change your password on the authentic official service.");
    recommendations.push("Report this URL to your organization's IT/Security team or abuse@provider.");
  } else if (riskLevel === "SUSPICIOUS") {
    recommendations.push("Verify the exact spelling of the domain against official documentation.");
    recommendations.push("Check whether you were expecting this communication or if it originated from an unsolicited notification.");
    recommendations.push("Navigate to the organization's verified homepage via a search engine rather than clicking this link.");
  } else {
    recommendations.push("No obvious high-severity indicators were identified by static rule analysis.");
    recommendations.push("Remember that PhishShield provides risk assessments based on static heuristics, not a 100% guarantee.");
    recommendations.push("Always check that your browser shows the anticipated domain name before entering sensitive data.");
  }
  return {
    targetUrl: rawInput,
    normalizedUrl: fullHref,
    domain: secondLevelDomain,
    hostname,
    protocol,
    port: port || (protocol === "https:" ? "443" : "80"),
    path: pathname || "/",
    riskLevel,
    riskScore: finalRiskScore,
    scoreBreakdown: {
      baseScore: 0,
      penaltyPoints,
      mitigationPoints: 0
    },
    findings,
    recommendations,
    safeToVisit: riskLevel === "LOW",
    analyzedAt: (/* @__PURE__ */ new Date()).toISOString(),
    scanType: "url"
  };
}

// src/detection/emailAnalyzer.ts
var EMAIL_PATTERNS = [
  // 1. Password & Credential Requests
  {
    id: "RULE-PWD-REQ",
    ruleId: "CREDENTIAL_HARVESTING_LURE",
    title: "Explicit Request for Password or Login Credentials",
    severity: "CRITICAL",
    penalty: 50,
    pattern: /(enter|reply\s+with|provide|confirm|update|verify|send|input|share)\s+(?:[\w\s]{0,25})?(password|passcode|pin|secret\s+key|private\s+key|login\s+details|credentials)/i,
    description: "Legitimate organizations, banks, and technology providers will NEVER ask you to disclose your password, PIN, or private security keys via email.",
    recommendation: "Never type or send passwords in response to an email. Treat this message as a credential harvesting attempt.",
    flagField: "hasCredentialRequest"
  },
  // 2. Multi-Factor / OTP Theft
  {
    id: "RULE-OTP-THEFT",
    ruleId: "OTP_INTERCEPTION_ATTEMPT",
    title: "Request for One-Time Passcode (OTP) or Verification Code",
    severity: "CRITICAL",
    penalty: 50,
    pattern: /(one-time\s+password|otp|verification\s+code|2fa\s+code|security\s+code|authentication\s+pin|6-digit\s+code|sms\s+code)/i,
    description: "The email prompts for a verification code or OTP. Attackers who have already acquired your password use this tactic to hijack your account in real-time by stealing your two-factor token.",
    recommendation: "Never share authentication codes with anyone. OTP codes are meant exclusively for direct entry into your known authenticator prompt.",
    flagField: "hasOtpRequest"
  },
  // 3. Urgent or Threatening Language / Fake Deadlines
  {
    id: "RULE-URGENCY-FEAR",
    ruleId: "PSYCHOLOGICAL_URGENCY_PRESSURE",
    title: "High-Urgency Coercive Language & Artificial Deadlines",
    severity: "HIGH",
    penalty: 30,
    pattern: /(within\s+(24|48|12)\s+hours|immediately|immediate\s+action\s+required|urgent\s+action|account\s+will\s+be\s+(closed|suspended|locked|terminated|deleted)|legal\s+action|arrest\s+warrant|penalty\s+fee|final\s+notice|last\s+warning)/i,
    description: "The email utilizes aggressive urgency, fear, or impending disciplinary/legal action to bypass logical skepticism and force rapid, uncritical clicking.",
    recommendation: "Take a breath. Legitimate critical issues rarely give 24-hour ultimatums via unsolicited email. Independently contact the organization using an established channel.",
    flagField: "hasUrgentLanguage"
  },
  // 4. Fake Account Suspension / Security Alert
  {
    id: "RULE-ACCOUNT-ALERT",
    ruleId: "DECEPTIVE_SECURITY_ALERT",
    title: "Fabricated Account Suspension or Security Breach Notification",
    severity: "HIGH",
    penalty: 25,
    pattern: /(suspicious\s+activity\s+detected|unauthorized\s+sign-in|unauthorized\s+transaction|account\s+has\s+been\s+restricted|security\s+alert|failed\s+login\s+attempt|verify\s+your\s+identity\s+now)/i,
    description: 'Attackers create fake security panic claiming your account was compromised or restricted, tricking you into clicking their fake "Unlock" or "Verify" link.',
    recommendation: "Do not click the link in the email. Instead, open a new browser tab, go directly to the service provider, and log in to inspect official notifications in your account center.",
    flagField: "hasBrandImpersonation"
  },
  // 5. Payment Lure / Fake Invoices / Wire Transfers (BEC)
  {
    id: "RULE-PAYMENT-BEC",
    ruleId: "FINANCIAL_WIRE_OR_INVOICE_LURE",
    title: "Financial Lure: Unsolicited Invoices, Wire Transfers or Gift Cards",
    severity: "HIGH",
    penalty: 30,
    pattern: /(overdue\s+invoice|wire\s+transfer|remittance\s+advice|purchase\s+order\s+attached|direct\s+deposit|gift\s+card|apple\s+gift\s+card|steam\s+card|cryptocurrency\s+payment|bitcoin\s+transfer|geek\s+squad|norton\s+renewal|mcafee\s+auto-renewal|charged\s+\$\d{2,4})/i,
    description: "Common Business Email Compromise (BEC) and refund scam lure. The email claims you will be charged hundreds of dollars unless you call a fake support number or authorize an urgent wire transfer.",
    recommendation: "Do not call telephone numbers provided inside suspicious emails. Check your credit card or bank portal directly to verify whether any charge actually exists.",
    flagField: "hasFinancialLure"
  },
  // 6. Lottery, Prize, or Inheritance Scams
  {
    id: "RULE-LOTTERY-SCAM",
    ruleId: "ADVANCE_FEE_PRIZE_SCAM",
    title: "Unrealistic Prize, Lottery, or Inheritance Claim",
    severity: "HIGH",
    penalty: 35,
    pattern: /(congratulations!|you\s+have\s+won|lottery\s+winner|million\s+dollars|beneficiary|inheritance\s+fund|claim\s+your\s+prize|exclusive\s+reward|crypto\s+giveaway)/i,
    description: 'Advance-fee scam pattern. Attackers promise millions of dollars or prizes in exchange for "processing fees" or bank account verification.',
    recommendation: "You cannot win a lottery or prize you never entered. Delete this message immediately.",
    flagField: "hasFinancialLure"
  },
  // 7. Generic Greetings (Impersonal)
  {
    id: "RULE-GENERIC-GREETING",
    ruleId: "IMPERSONAL_GENERIC_GREETING",
    title: "Impersonal Generic Salutation Detected",
    severity: "LOW",
    penalty: 15,
    pattern: /(?:^|\n)\s*(dear\s+(customer|user|client|member|account\s+holder|valued\s+customer|friend)|attention\s+sir\/madam|hello\s+dear)/i,
    description: 'Mass phishing kits broadcast emails to millions of recipients without knowing individual names, relying on impersonal placeholders like "Dear Customer". Organizations you do business with usually address you by your actual registered name.',
    recommendation: "Compare this greeting against legitimate past billing emails from the same organization.",
    flagField: "hasGenericGreeting"
  },
  // 8. Brand Impersonation In Text
  {
    id: "RULE-BRAND-IMPERSONATION",
    ruleId: "HIGH_PROFILE_BRAND_IMPERSONATION",
    title: "Brand Impersonation Markers in Message Body",
    severity: "MEDIUM",
    penalty: 20,
    pattern: /(paypal\s+security\s+team|microsoft\s+account\s+team|apple\s+support\s+desk|google\s+security\s+operations|dhl\s+express\s+delivery|usps\s+tracking|federal\s+reserve|internal\s+revenue\s+service|irs\s+refund)/i,
    description: "The email cites reputable multinational institutions known to be among the most heavily spoofed brands globally.",
    recommendation: "Scrutinize the real sender email address domain (the part after @) to check if it matches the legitimate company domain.",
    flagField: "hasBrandImpersonation"
  },
  // 9. Suspicious Attachment References
  {
    id: "RULE-ATTACHMENT-LURE",
    ruleId: "MALICIOUS_ATTACHMENT_LURE",
    title: "Dangerous Attachment Lure Mentioned in Text",
    severity: "HIGH",
    penalty: 30,
    pattern: /(see\s+the\s+attached|attached\s+(zip|iso|exe|scr|vbs|html|rar|macro|document|invoice|receipt)|open\s+the\s+attachment|enable\s+macros|enable\s+editing)/i,
    description: "The email urges the recipient to download or open an attachment, or prompts the user to enable macros. Malicious Office files and compressed archives are primary delivery vehicles for ransomware and spyware.",
    recommendation: 'Never open attachments from unexpected emails. Never click "Enable Content" or "Enable Macros" on downloaded documents.',
    flagField: "hasSuspiciousAttachments"
  },
  // 10. Deceptive Action Links Mentioned
  {
    id: "RULE-CLICK-HERE",
    ruleId: "VAGUE_CALL_TO_ACTION_LINK",
    title: 'Vague Call-To-Action Link ("Click Here", "Update Now")',
    severity: "MEDIUM",
    penalty: 15,
    pattern: /(click\s+here\s+to\s+(verify|update|unlock|restore|login)|follow\s+this\s+link|visit\s+the\s+link\s+below|click\s+the\s+button\s+below)/i,
    description: "Urging users to click generic hyperlinks masks the true destination URL behind friendly display text.",
    recommendation: "Hover over the link without clicking to inspect the true destination address shown in the browser or mail client status bar.",
    flagField: "hasSuspiciousLinks"
  }
];
function analyzeEmail(subject, body) {
  const cleanBody = (body || "").trim();
  const cleanSubject = (subject || "").trim();
  if (!cleanBody && !cleanSubject) {
    throw new Error("Please enter email content or an email subject to analyze.");
  }
  const combinedText = `${cleanSubject}

${cleanBody}`;
  const findings = [];
  const recommendations = [];
  let totalPenalty = 0;
  const detectedIndicators = {
    hasUrgentLanguage: false,
    hasCredentialRequest: false,
    hasOtpRequest: false,
    hasSuspiciousLinks: false,
    hasSuspiciousAttachments: false,
    hasGenericGreeting: false,
    hasBrandImpersonation: false,
    hasFinancialLure: false
  };
  for (const rule of EMAIL_PATTERNS) {
    if (rule.pattern.test(combinedText)) {
      totalPenalty += rule.penalty;
      findings.push({
        id: rule.id,
        ruleId: rule.ruleId,
        title: rule.title,
        severity: rule.severity,
        description: rule.description,
        recommendation: rule.recommendation
      });
      if (rule.flagField) {
        detectedIndicators[rule.flagField] = true;
      }
    }
  }
  const urlMatches = combinedText.match(/https?:\/\/[^\s]+/gi) || [];
  if (urlMatches.length > 0) {
    detectedIndicators.hasSuspiciousLinks = true;
    findings.push({
      id: "RULE-EMBEDDED-LINKS",
      ruleId: "EMBEDDED_HYPERLINKS_FOUND",
      title: `${urlMatches.length} Embedded Hyperlink(s) Identified in Email Body`,
      severity: urlMatches.length > 3 ? "HIGH" : "MEDIUM",
      description: `The email contains ${urlMatches.length} explicit link(s). Always analyze each destination link with the PhishShield URL Analyzer before interacting.`,
      recommendation: "Copy the destination URL safely and scan it in PhishShield's URL Phishing Analyzer."
    });
    totalPenalty += Math.min(25, urlMatches.length * 8);
  }
  const finalRiskScore = Math.min(100, Math.max(0, totalPenalty));
  let riskLevel = "LOW";
  if (finalRiskScore >= 60) {
    riskLevel = "HIGH";
  } else if (finalRiskScore >= 25) {
    riskLevel = "SUSPICIOUS";
  } else {
    riskLevel = "LOW";
  }
  if (riskLevel === "HIGH") {
    recommendations.push("Do NOT reply to this email or communicate with the sender.");
    recommendations.push("Do NOT click any links, open attachments, or call phone numbers in the message.");
    recommendations.push("Report this message as Phishing in your email client (e.g. Gmail/Outlook) to update spam filters.");
    recommendations.push("If you already clicked a link or sent credentials, reset your password immediately and contact your IT administrator.");
  } else if (riskLevel === "SUSPICIOUS") {
    recommendations.push("Exercise caution. Contact the supposed sender via a known trusted phone number or new email thread.");
    recommendations.push("Verify whether you were genuinely anticipating this transaction or message.");
    recommendations.push("Scan any specific links in this email using the PhishShield URL Analyzer.");
  } else {
    recommendations.push("No obvious high-severity phishing signatures were detected in this text.");
    recommendations.push("Note that text-only analysis cannot verify the true identity of the sender or mail server reputation.");
    recommendations.push("Always confirm the authenticity of unexpected requests, especially those involving funds or credentials.");
  }
  const previewSummary = cleanSubject ? `Subject: "${cleanSubject.slice(0, 60)}${cleanSubject.length > 60 ? "..." : ""}"` : `Body excerpt: "${cleanBody.slice(0, 60)}${cleanBody.length > 60 ? "..." : ""}"`;
  return {
    subject: cleanSubject || void 0,
    previewSummary,
    riskLevel,
    riskScore: finalRiskScore,
    findings,
    recommendations,
    detectedIndicators,
    analyzedAt: (/* @__PURE__ */ new Date()).toISOString(),
    scanType: "email"
  };
}

// server/routes/analyzeRoutes.ts
var analyzeRouter = Router2();
function generateEventId() {
  return `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}
function userExists(userId) {
  try {
    return Boolean(db.prepare("SELECT id FROM users WHERE id = ?").get(userId));
  } catch {
    return false;
  }
}
analyzeRouter.post("/url", optionalAuth, (req, res) => {
  try {
    const { url, saveToHistory } = req.body || {};
    if (!url || typeof url !== "string" || !url.trim()) {
      res.status(400).json({ error: "Please submit a valid URL string to analyze." });
      return;
    }
    const result = analyzeUrl(url);
    let savedScanId;
    if (req.user?.id && saveToHistory !== false && userExists(req.user.id)) {
      try {
        const candidateId = `scn_url_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const now = (/* @__PURE__ */ new Date()).toISOString();
        db.prepare(`
          INSERT INTO scans (id, user_id, scan_type, input_summary, target_normalized, risk_level, risk_score, findings_json, recommendations_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          candidateId,
          req.user.id,
          "url",
          result.targetUrl,
          result.normalizedUrl,
          result.riskLevel,
          result.riskScore,
          JSON.stringify(result.findings),
          JSON.stringify(result.recommendations),
          now
        );
        db.prepare(`
          INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(
          generateEventId(),
          req.user.id,
          "URL_SCAN_PERFORMED",
          req.ip || "127.0.0.1",
          req.get("user-agent") || "Unknown",
          now
        );
        savedScanId = candidateId;
      } catch (dbErr) {
        console.warn("[PhishShield] Optional URL scan history save skipped:", dbErr);
      }
    }
    res.json({
      ...result,
      scanId: savedScanId,
      saved: Boolean(savedScanId)
    });
  } catch (err) {
    res.status(400).json({
      error: err.message || "Failed to analyze URL."
    });
  }
});
analyzeRouter.post("/email", optionalAuth, (req, res) => {
  try {
    const { subject, body, saveToHistory } = req.body || {};
    if (!body && !subject) {
      res.status(400).json({ error: "Please provide email text or subject to analyze." });
      return;
    }
    const result = analyzeEmail(subject, body);
    let savedScanId;
    if (req.user?.id && saveToHistory !== false && userExists(req.user.id)) {
      try {
        const candidateId = `scn_email_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const now = (/* @__PURE__ */ new Date()).toISOString();
        db.prepare(`
          INSERT INTO scans (id, user_id, scan_type, input_summary, target_normalized, risk_level, risk_score, findings_json, recommendations_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          candidateId,
          req.user.id,
          "email",
          result.previewSummary,
          null,
          result.riskLevel,
          result.riskScore,
          JSON.stringify(result.findings),
          JSON.stringify(result.recommendations),
          now
        );
        db.prepare(`
          INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(
          generateEventId(),
          req.user.id,
          "EMAIL_SCAN_PERFORMED",
          req.ip || "127.0.0.1",
          req.get("user-agent") || "Unknown",
          now
        );
        savedScanId = candidateId;
      } catch (dbErr) {
        console.warn("[PhishShield] Optional email scan history save skipped:", dbErr);
      }
    }
    res.json({
      ...result,
      scanId: savedScanId,
      saved: Boolean(savedScanId)
    });
  } catch (err) {
    res.status(400).json({
      error: err.message || "Failed to analyze email content."
    });
  }
});

// server/routes/scanRoutes.ts
import { Router as Router3 } from "express";
var scanRouter = Router3();
scanRouter.get("/scans", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { type, risk, search, limit = "50", offset = "0" } = req.query;
    let query = "SELECT * FROM scans WHERE user_id = ?";
    const params = [userId];
    if (type && type !== "all") {
      query += " AND scan_type = ?";
      params.push(type);
    }
    if (risk && risk !== "all") {
      query += " AND risk_level = ?";
      params.push(risk);
    }
    if (search && typeof search === "string" && search.trim()) {
      query += " AND (input_summary LIKE ? OR target_normalized LIKE ?)";
      const term = `%${search.trim()}%`;
      params.push(term, term);
    }
    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit, 10) || 50, parseInt(offset, 10) || 0);
    const rows = db.prepare(query).all(...params);
    const scans = rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      scanType: row.scan_type,
      inputSummary: row.input_summary,
      targetNormalized: row.target_normalized,
      riskLevel: row.risk_level,
      riskScore: row.risk_score,
      findings: JSON.parse(row.findings_json || "[]"),
      recommendations: JSON.parse(row.recommendations_json || "[]"),
      createdAt: row.created_at
    }));
    res.json({ scans, count: scans.length });
  } catch (err) {
    console.error("Scan history fetch error:", err);
    res.status(500).json({ error: "Failed to retrieve scan history." });
  }
});
scanRouter.get("/scans/:id", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const scanId = req.params.id;
    const row = db.prepare("SELECT * FROM scans WHERE id = ? AND user_id = ?").get(scanId, userId);
    if (!row) {
      res.status(404).json({ error: "Scan record not found or access denied." });
      return;
    }
    res.json({
      id: row.id,
      userId: row.user_id,
      scanType: row.scan_type,
      inputSummary: row.input_summary,
      targetNormalized: row.target_normalized,
      riskLevel: row.risk_level,
      riskScore: row.risk_score,
      findings: JSON.parse(row.findings_json || "[]"),
      recommendations: JSON.parse(row.recommendations_json || "[]"),
      createdAt: row.created_at
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch scan detail." });
  }
});
scanRouter.delete("/scans/:id", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const scanId = req.params.id;
    const result = db.prepare("DELETE FROM scans WHERE id = ? AND user_id = ?").run(scanId, userId);
    if (result.changes === 0) {
      res.status(404).json({ error: "Scan record not found or permission denied." });
      return;
    }
    db.prepare(`
      INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      "SCAN_DELETED",
      req.ip || "127.0.0.1",
      req.get("user-agent") || "Unknown",
      (/* @__PURE__ */ new Date()).toISOString()
    );
    res.json({ message: "Scan record deleted successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete scan record." });
  }
});
scanRouter.delete("/scans", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const result = db.prepare("DELETE FROM scans WHERE user_id = ?").run(userId);
    db.prepare(`
      INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      "ALL_SCANS_CLEARED",
      req.ip || "127.0.0.1",
      req.get("user-agent") || "Unknown",
      (/* @__PURE__ */ new Date()).toISOString()
    );
    res.json({
      message: "All scan records cleared successfully.",
      recordsDeleted: result.changes
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to clear scan history." });
  }
});
scanRouter.get("/dashboard/stats", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const totalStmt = db.prepare("SELECT COUNT(*) as count FROM scans WHERE user_id = ?");
    const totalScans = totalStmt.get(userId).count;
    const urlStmt = db.prepare("SELECT COUNT(*) as count FROM scans WHERE user_id = ? AND scan_type = 'url'");
    const totalUrlScans = urlStmt.get(userId).count;
    const emailStmt = db.prepare("SELECT COUNT(*) as count FROM scans WHERE user_id = ? AND scan_type = 'email'");
    const totalEmailScans = emailStmt.get(userId).count;
    const highStmt = db.prepare("SELECT COUNT(*) as count FROM scans WHERE user_id = ? AND risk_level = 'HIGH'");
    const highRiskCount = highStmt.get(userId).count;
    const suspStmt = db.prepare("SELECT COUNT(*) as count FROM scans WHERE user_id = ? AND risk_level = 'SUSPICIOUS'");
    const suspiciousCount = suspStmt.get(userId).count;
    const lowStmt = db.prepare("SELECT COUNT(*) as count FROM scans WHERE user_id = ? AND risk_level = 'LOW'");
    const lowRiskCount = lowStmt.get(userId).count;
    const avgStmt = db.prepare("SELECT AVG(risk_score) as avgScore FROM scans WHERE user_id = ?");
    const avgScoreResult = avgStmt.get(userId);
    const averageRiskScore = avgScoreResult?.avgScore ? Math.round(avgScoreResult.avgScore) : 0;
    const recentRows = db.prepare(`
      SELECT * FROM scans WHERE user_id = ? ORDER BY created_at DESC LIMIT 5
    `).all(userId);
    const recentScans = recentRows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      scanType: row.scan_type,
      inputSummary: row.input_summary,
      targetNormalized: row.target_normalized,
      riskLevel: row.risk_level,
      riskScore: row.risk_score,
      findings: JSON.parse(row.findings_json || "[]"),
      recommendations: JSON.parse(row.recommendations_json || "[]"),
      createdAt: row.created_at
    }));
    const riskDistribution = [
      { name: "Low Risk", value: lowRiskCount, color: "#10b981" },
      { name: "Suspicious", value: suspiciousCount, color: "#f59e0b" },
      { name: "High Risk", value: highRiskCount, color: "#ef4444" }
    ];
    const sevenDaysAgo = new Date(Date.now() - 7 * 864e5).toISOString();
    const activityRows = db.prepare(`
      SELECT substr(created_at, 1, 10) as day,
             COUNT(*) as total,
             SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as highCount
      FROM scans
      WHERE user_id = ? AND created_at >= ?
      GROUP BY day
      ORDER BY day ASC
    `).all(userId, sevenDaysAgo);
    const activityOverTime = activityRows.map((row) => ({
      date: row.day,
      scans: row.total,
      highRisk: row.highCount || 0
    }));
    res.json({
      totalScans,
      totalUrlScans,
      totalEmailScans,
      highRiskCount,
      suspiciousCount,
      lowRiskCount,
      averageRiskScore,
      recentScans,
      riskDistribution,
      activityOverTime
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ error: "Failed to compute dashboard statistics." });
  }
});
scanRouter.get("/profile", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const user = db.prepare("SELECT id, email, display_name, email_verified, created_at FROM users WHERE id = ?").get(userId);
    if (!user) {
      res.status(404).json({ error: "Profile not found." });
      return;
    }
    const events = db.prepare("SELECT id, event_type, ip_address, timestamp FROM security_events WHERE user_id = ? ORDER BY timestamp DESC LIMIT 10").all(userId);
    res.json({
      profile: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        emailVerified: Boolean(user.email_verified),
        createdAt: user.created_at
      },
      auditLog: events
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to load profile." });
  }
});
scanRouter.put("/profile", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { displayName, currentPassword, newPassword } = req.body;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    if (!user) {
      res.status(404).json({ error: "User not found." });
      return;
    }
    if (newPassword) {
      if (!currentPassword) {
        res.status(400).json({ error: "Current password is required to set a new password." });
        return;
      }
      const match = await comparePassword(currentPassword, user.password_hash);
      if (!match) {
        res.status(400).json({ error: "Current password is incorrect." });
        return;
      }
      const check = validatePasswordStrength(newPassword);
      if (!check.valid) {
        res.status(400).json({ error: check.message || "New password does not meet security requirements." });
        return;
      }
      const newHash = await hashPassword(newPassword);
      db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(newHash, now, userId);
      db.prepare(`
        INSERT INTO security_events (id, user_id, event_type, ip_address, user_agent, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        userId,
        "PASSWORD_CHANGED",
        req.ip || "127.0.0.1",
        req.get("user-agent") || "Unknown",
        now
      );
    }
    if (displayName && typeof displayName === "string" && displayName.trim().length >= 2) {
      db.prepare("UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?").run(displayName.trim(), now, userId);
    }
    res.json({ message: "Profile updated successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to update profile." });
  }
});
scanRouter.delete("/profile", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    db.prepare("DELETE FROM users WHERE id = ?").run(userId);
    res.json({ message: "Your account and all associated scan data have been permanently removed." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete account." });
  }
});

// server/app.ts
try {
  initializeSeedData();
} catch (err) {
  console.error("[PhishShield] Failed to initialize seed data:", err);
}
function createApiApp() {
  const app2 = express();
  app2.set("trust proxy", 1);
  app2.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  app2.use(express.json({ limit: "256kb" }));
  app2.use(express.urlencoded({ extended: true, limit: "256kb" }));
  const configuredOrigins = new Set(
    [
      process.env.APP_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : void 0,
      process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : void 0
    ].filter((v) => Boolean(v))
  );
  app2.use((req, res, next) => {
    const requestHost = req.get("x-forwarded-host") || req.get("host");
    const corsMiddleware = cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        try {
          const parsed = new URL(origin);
          const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
          const matchesHost = Boolean(requestHost && parsed.host === requestHost);
          const isConfigured = configuredOrigins.has(origin);
          if (isLocal || matchesHost || isConfigured) {
            callback(null, true);
            return;
          }
        } catch {
        }
        callback(null, false);
      },
      credentials: true
    });
    corsMiddleware(req, res, next);
  });
  const rateLimitMap = /* @__PURE__ */ new Map();
  const RATE_LIMIT_WINDOW = 60 * 1e3;
  const MAX_REQUESTS_PER_WINDOW = 120;
  function rateLimiter(req, res, next) {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const clientData = rateLimitMap.get(ip);
    if (!clientData || now > clientData.resetTime) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
      next();
    } else if (clientData.count < MAX_REQUESTS_PER_WINDOW) {
      clientData.count++;
      next();
    } else {
      res.status(429).json({
        error: "Rate limit exceeded. Too many requests from your network. Please wait a moment.",
        retryAfterSeconds: Math.ceil((clientData.resetTime - now) / 1e3)
      });
    }
  }
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of rateLimitMap.entries()) {
      if (now > data.resetTime) {
        rateLimitMap.delete(ip);
      }
    }
  }, 5 * 60 * 1e3);
  if (typeof cleanupTimer.unref === "function") {
    cleanupTimer.unref();
  }
  app2.use("/api", rateLimiter);
  app2.get("/api/health", (_req, res) => {
    res.json({
      status: "ONLINE",
      service: "PhishShield Cyber Threat Engine",
      engineVersion: "2.4.0-enterprise",
      runtime: process.env.VERCEL ? "Vercel Serverless (Node 22)" : "Node.js Express",
      database: dbStorageMode,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app2.use("/api/auth", authRouter);
  app2.use("/api/analyze", analyzeRouter);
  app2.use("/api", scanRouter);
  app2.use("/api", (req, res) => {
    res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
      code: "API_NOT_FOUND"
    });
  });
  app2.use((err, _req, res, _next) => {
    console.error("Unhandled server error:", err);
    res.status(500).json({
      error: "Internal cybersecurity engine error.",
      code: "INTERNAL_ERROR"
    });
  });
  return app2;
}
var app = createApiApp();
var app_default = app;
export {
  createApiApp,
  app_default as default
};
