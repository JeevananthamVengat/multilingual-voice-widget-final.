#!/usr/bin/env node
/**
 * API Integration Test — run with: node test-api.js
 * Tests all backend endpoints: health, chat, SMS compose, email compose, call script
 * Requires backend running on localhost:3001 with GROQ_API_KEY set.
 */
require('dotenv').config();
const https = require('https');
const http  = require('http');

const BASE = `http://localhost:${process.env.PORT || 3001}`;
const PASS = '\x1b[32m✅ PASS\x1b[0m';
const FAIL = '\x1b[31m❌ FAIL\x1b[0m';
const INFO = '\x1b[36mℹ️  \x1b[0m';

let passed = 0;
let failed = 0;

async function req(method, path, body) {
  return new Promise((resolve, reject) => {
    const url  = new URL(BASE + path);
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: url.hostname,
      port:     url.port || 80,
      path:     url.pathname,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
      },
    };
    const r = http.request(opts, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
        catch { resolve({ status: res.statusCode, body: raw }); }
      });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

function assert(label, condition, details) {
  if (condition) {
    console.log(`${PASS} ${label}`);
    passed++;
  } else {
    console.log(`${FAIL} ${label}${details ? ` — ${details}` : ''}`);
    failed++;
  }
}

async function run() {
  console.log('\n\x1b[1m🧪 Multilingual Voice Widget — API Tests\x1b[0m');
  console.log('─'.repeat(50));

  // ── 1. Health ─────────────────────────────────────────────
  console.log('\n[1/5] Health Check');
  try {
    const { status, body } = await req('GET', '/api/health');
    assert('GET /api/health returns 200',       status === 200);
    assert('status field is present',           !!body.status);
    assert('services object is present',        !!body.services);
    assert('groq service detected',             body.services.groq === true, 'GROQ_API_KEY missing?');
    console.log(`${INFO} Services:`, JSON.stringify(body.services));
  } catch (e) {
    assert('Backend reachable at localhost:3001', false, e.message + ' — is backend running?');
  }

  // ── 2. Chat ───────────────────────────────────────────────
  console.log('\n[2/5] Chat (Groq LLaMA 3.1)');
  try {
    const { status, body } = await req('POST', '/api/chat', {
      messages:   [{ role: 'user', content: 'Say "hello" in Tamil.' }],
      language:   'Tamil',
      region:     'Indian Tamil',
      agentMode:  'chat',
    });
    assert('POST /api/chat returns 200',     status === 200);
    assert('reply field present',            !!body.reply);
    assert('reply is a non-empty string',    typeof body.reply === 'string' && body.reply.length > 0);
    console.log(`${INFO} Reply: "${body.reply?.slice(0, 60)}…"`);
  } catch (e) {
    assert('Chat endpoint reachable', false, e.message);
  }

  // ── 3. SMS Compose ────────────────────────────────────────
  console.log('\n[3/5] SMS Compose');
  try {
    const { status, body } = await req('POST', '/api/sms/compose', {
      prompt:   'Remind someone their appointment is tomorrow at 10am.',
      language: 'English',
      region:   'Indian',
    });
    assert('POST /api/sms/compose returns 200',   status === 200);
    assert('message field present',               !!body.message);
    assert('message under 320 chars',             (body.message || '').length <= 320);
    console.log(`${INFO} SMS: "${body.message?.slice(0, 80)}…"`);
  } catch (e) {
    assert('SMS compose reachable', false, e.message);
  }

  // ── 4. Email Compose ──────────────────────────────────────
  console.log('\n[4/5] Email Compose');
  try {
    const { status, body } = await req('POST', '/api/email/compose', {
      prompt:   'Write a professional follow-up email after a job interview.',
      language: 'Tamil',
      region:   'Indian Tamil',
    });
    assert('POST /api/email/compose returns 200', status === 200);
    assert('subject field present',               !!body.subject);
    assert('body field present',                  !!body.body);
    console.log(`${INFO} Subject: "${body.subject}"`);
  } catch (e) {
    assert('Email compose reachable', false, e.message);
  }

  // ── 5. Call Script ────────────────────────────────────────
  console.log('\n[5/5] Call Script');
  try {
    const { status, body } = await req('POST', '/api/call/script', {
      prompt:   'Ask a customer if they are satisfied with their recent order.',
      language: 'Tamil',
      region:   'Malaysian Tamil',
    });
    assert('POST /api/call/script returns 200', status === 200);
    assert('script field present',              !!body.script);
    assert('script is non-empty string',        typeof body.script === 'string' && body.script.length > 10);
    console.log(`${INFO} Script: "${body.script?.slice(0, 80)}…"`);
  } catch (e) {
    assert('Call script reachable', false, e.message);
  }

  // ── Summary ───────────────────────────────────────────────
  console.log('\n' + '─'.repeat(50));
  const total = passed + failed;
  const color = failed === 0 ? '\x1b[32m' : '\x1b[33m';
  console.log(`${color}Results: ${passed}/${total} passed${failed > 0 ? ` · ${failed} failed` : ''}\x1b[0m`);
  if (failed > 0) {
    console.log('\n\x1b[33m⚠️  Check:\x1b[0m');
    console.log('  1. backend/.env has GROQ_API_KEY set');
    console.log('  2. Backend is running: npm run dev:backend');
    console.log('  3. Port 3001 is not blocked\n');
  } else {
    console.log('\n\x1b[32m🎉 All tests passed! Backend is ready.\x1b[0m\n');
  }
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((e) => { console.error(e); process.exit(1); });
