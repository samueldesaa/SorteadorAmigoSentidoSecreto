/**
 * test-crypto.js
 * Teste unitário e de estresse para a criptografia AES-GCM + PBKDF2 com Web Crypto API
 */

const { webcrypto } = require('crypto');
const crypto = webcrypto;

// Helper base64url
function bufferToBase64Url(buf) {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return Buffer.from(binary, 'binary').toString('base64url');
}

function base64UrlToBuffer(b64url) {
  const buf = Buffer.from(b64url, 'base64url');
  return new Uint8Array(buf).buffer;
}

async function deriveKey(code, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(code),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptResult(payload, code) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(code, salt);

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(JSON.stringify(payload))
  );

  const bundle = {
    v: 1,
    g: payload.giver,
    s: bufferToBase64Url(salt),
    i: bufferToBase64Url(iv),
    c: bufferToBase64Url(ciphertext)
  };

  return bufferToBase64Url(enc.encode(JSON.stringify(bundle)));
}

async function decryptResult(token, code) {
  const dec = new TextDecoder();
  const bundleJson = dec.decode(base64UrlToBuffer(token));
  const bundle = JSON.parse(bundleJson);

  const salt = new Uint8Array(base64UrlToBuffer(bundle.s));
  const iv = new Uint8Array(base64UrlToBuffer(bundle.i));
  const ciphertext = base64UrlToBuffer(bundle.c);

  const key = await deriveKey(code, salt);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );

  return JSON.parse(dec.decode(decrypted));
}

async function runTests() {
  console.log('Testando fluxo criptográfico AES-GCM + PBKDF2...');

  const originalPayload = {
    giver: 'Samuel',
    receiver: 'Jamily',
    sense: { id: 'olfato', name: 'Olfato', emoji: '👃', tip: 'Velas aromáticas, perfumes' }
  };

  const correctCode = '7394';
  const wrongCode = '9999';

  // 1. Criptografar
  const token = await encryptResult(originalPayload, correctCode);
  console.log('✓ Token gerado com sucesso:', token.substring(0, 30) + '...');

  // 2. Decriptografar com código correto
  const decrypted = await decryptResult(token, correctCode);
  if (decrypted.receiver === 'Jamily' && decrypted.sense.name === 'Olfato') {
    console.log('✓ Decriptografia com código correto sucedida!');
  } else {
    throw new Error('Falha no conteúdo decriptografado');
  }

  // 3. Decriptografar com código errado (deve falhar)
  let failedAsExpected = false;
  try {
    await decryptResult(token, wrongCode);
  } catch (err) {
    failedAsExpected = true;
    console.log('✓ Código incorreto foi devidamente rejeitado com erro de autenticação tag!');
  }

  if (!failedAsExpected) {
    throw new Error('Erro: código errado não gerou falha!');
  }

  console.log('✅ Todos os testes criptográficos passaram com 100% de precisão!');
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
