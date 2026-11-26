#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const targetDir = path.resolve(process.argv[2] || 'backend');

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage']);
const FORBIDDEN_FILENAMES = new Set(['.env', '.env.local', '.env.production']);
const FORBIDDEN_EXTENSIONS = new Set(['.pem', '.key', '.p12', '.pfx']);

const SECRET_PATTERNS = [
  { name: 'OpenAI / Stripe style secret key', regex: /\b(?:sk|rk)_(?:live|test|proj)?[A-Za-z0-9_-]{16,}\b/g },
  { name: 'Google API Key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { name: 'GitHub Token', regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g },
  { name: 'AWS Access Key ID', regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'Hardcoded Bearer JWT', regex: /Bearer\s+eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g },
  { name: 'Private Key Block', regex: /-----BEGIN (?:RSA |EC |OPENSSH |PRIVATE )?PRIVATE KEY-----/g },
  { name: 'Database URL with hardcoded password', regex: /\bpostgres(?:ql)?:\/\/[^:\s]+:[^@\s${}]+@[^/\s]+/gi },
  { name: 'Hardcoded JWT/Encryption secret assignment', regex: /\b(?:jwt[_-]?(?:access|refresh)?[_-]?secret|data[_-]?encryption[_-]?key|api[_-]?secret|client[_-]?secret)\s*[:=]\s*['"`][^'"`${}]{12,}['"`]/gi },
];

const findings = [];

function scan(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scan(fullPath);
      continue;
    }
    if (FORBIDDEN_FILENAMES.has(entry.name)) {
      findings.push({ file: fullPath, issue: `Forbidden secret file present: ${entry.name}` });
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (FORBIDDEN_EXTENSIONS.has(ext)) {
      findings.push({ file: fullPath, issue: `Forbidden private key/cert file: ${entry.name}` });
      continue;
    }
    if (!/\.(js|ts|mjs|cjs|json|yml|yaml|sql|env\.example)$/i.test(entry.name)) continue;
    const content = fs.readFileSync(fullPath, 'utf8');
    for (const { name, regex } of SECRET_PATTERNS) {
      regex.lastIndex = 0;
      if (regex.test(content)) {
        findings.push({ file: fullPath, issue: name });
      }
    }
  }
}

scan(targetDir);

if (findings.length > 0) {
  console.error('Potential secrets or forbidden files detected in backend:');
  for (const f of findings) {
    console.error(`- ${f.file}: ${f.issue}`);
  }
  process.exit(1);
}

console.log(`OK: No hardcoded secrets or forbidden key files found in ${targetDir}`);
