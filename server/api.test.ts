/**
 * PhishShield Vercel Serverless API Integration Test
 * Verifies the built api/index.js Express handler under simulated Vercel runtime (VERCEL=1).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';

process.env.VERCEL = '1';
process.env.DB_PATH = `/tmp/phishshield_test_${Date.now()}.db`;
process.env.JWT_SECRET = 'test_runtime_secret_key_for_verification_only';

const { default: vercelApp } = await import('../api/index.js');

function startTestServer() {
  return new Promise<{ server: http.Server; baseUrl: string }>((resolve) => {
    const server = http.createServer(vercelApp);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test('Vercel serverless bundle handles health, auth, URL analyzer, email analyzer, and scan persistence', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.equal(healthData.status, 'ONLINE');
    assert.match(healthData.runtime, /Vercel Serverless/);

    // 2. Public URL analysis (no auth required)
    const urlRes = await fetch(`${baseUrl}/api/analyze/url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://paypal-account-verify.xyz/update-login' })
    });
    assert.equal(urlRes.status, 200);
    const urlData = await urlRes.json();
    assert.equal(urlData.riskLevel, 'HIGH');
    assert.ok(urlData.riskScore >= 60);
    assert.ok(Array.isArray(urlData.findings) && urlData.findings.length >= 2);

    // 3. Public Email analysis
    const emailRes = await fetch(`${baseUrl}/api/analyze/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: 'Urgent: Account Suspension Notice',
        body: 'Dear Customer, reply within 24 hours with your password and 6-digit OTP verification code.'
      })
    });
    assert.equal(emailRes.status, 200);
    const emailData = await emailRes.json();
    assert.equal(emailData.riskLevel, 'HIGH');
    assert.ok(emailData.findings.length >= 2);

    // 4. Registration + Duplicate check + Login + Authenticated scan persistence
    const testEmail = `vercel_check_${Date.now()}@security.test`;
    const password = 'Password@123';

    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        displayName: 'Vercel Tester',
        password,
        confirmPassword: password,
        termsAccepted: true
      })
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.ok(regData.token);

    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        displayName: 'Vercel Tester',
        password,
        confirmPassword: password,
        termsAccepted: true
      })
    });
    assert.equal(dupRes.status, 409);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password })
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    const token = loginData.token;
    assert.ok(token);

    // Authenticated URL scan saves to history
    const authScanRes = await fetch(`${baseUrl}/api/analyze/url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        url: 'http://198.51.100.42/secure/banking-login.php',
        saveToHistory: true
      })
    });
    assert.equal(authScanRes.status, 200);
    const authScanData = await authScanRes.json();
    assert.equal(authScanData.saved, true);
    assert.ok(authScanData.scanId);

    const scansRes = await fetch(`${baseUrl}/api/scans`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(scansRes.status, 200);
    const scansData = await scansRes.json();
    assert.equal(scansData.scans.length, 1);

    // 5. Unknown API route returns structured JSON 404
    const notFoundRes = await fetch(`${baseUrl}/api/non-existent-route`);
    assert.equal(notFoundRes.status, 404);
    const notFoundData = await notFoundRes.json();
    assert.equal(notFoundData.code, 'API_NOT_FOUND');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
