import { readFileSync } from 'node:fs';

// Notification copy now lives in the i18n message catalogues, so scan every
// locale's `notifications.*` entries. The templates module itself must stay
// identifier-free too.
const locales = ['en', 'fr'];
const forbidden = /payload\.|patientName|doctorName|diagnos|symptom|medication|freeText|consultationNotes|appointmentId|orderId/i;
const violations = [];

for (const locale of locales) {
  const catalogue = JSON.parse(readFileSync(new URL(`../src/i18n/messages/${locale}.json`, import.meta.url), 'utf8'));
  for (const [key, value] of Object.entries(catalogue)) {
    if (!key.startsWith('notifications.') || typeof value !== 'string') continue;
    if (forbidden.test(value)) violations.push(`${locale}: ${key}`);
  }
}

const source = readFileSync(new URL('../src/modules/notifications/templates.ts', import.meta.url), 'utf8');
for (const line of source.split('\n')) {
  if (!line.trim().startsWith('//') && forbidden.test(line)) violations.push(`templates.ts: ${line.trim()}`);
}

if (violations.length) {
  console.error('Notification templates contain PHI or clinical terms:', violations.join('\n'));
  process.exit(1);
}
console.log('Notification templates are PHI-safe.');
