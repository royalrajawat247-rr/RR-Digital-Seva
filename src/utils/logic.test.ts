import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { FORM_SERVICE_OPTIONS, FREE_TOOLS, SCHEMES, UI_COPY } from '../data/schemes';
import { APP_URLS, clearRRLocalStorage, RR_LOCAL_STORAGE_KEYS, SOCIAL_URLS } from './links';
import {
  addTrackerEntry,
  appendFormOrderLedger,
  buildPrintableReceiptHtml,
  cycleOrderReceiptStatus,
  cycleTrackerStatus,
  DEFAULT_PREFERENCES,
  formatApplicationReceiptText,
  getReceiptVerificationCode,
  loadPreferences,
  removeFormOrderEntry,
  removeTrackerEntry,
} from './citizenHubStorage';
import {
  DEFAULT_QUIZ_INPUT,
  evaluateSchemeEligibility,
  loadQuizFilterActive,
  loadSavedQuizInput,
  saveQuizFilterActive,
  saveQuizInput,
} from './eligibilityEngine';
import {
  buildAssistanceMailto,
  buildAssistanceWhatsAppOrderUrl,
  buildWhatsAppShareUrl,
  cycleTheme,
  filterSchemes,
  formatDocsForWhatsApp,
  validateFormAssist,
} from './logic';
import {
  loadLocalStorageSnapshot,
  normalizeCachedSchemes,
  persistOfflineCache,
} from './offlineCache';
import {
  buildPrintableDocumentChecklistHtml,
  formatDocumentChecklistSlipText,
} from './documentChecklistSlip';
import { buildAppSharePayload, buildAssistanceSharePayload } from './webShare';

test('cycleTheme rotates smoothly through cosmic -> leaves -> amoled -> cosmic', () => {
  assert.equal(cycleTheme('cosmic'), 'leaves');
  assert.equal(cycleTheme('leaves'), 'amoled');
  assert.equal(cycleTheme('amoled'), 'cosmic');
});

test('PM Surya Ghar & Mudra Loan is promoted to top under All and UP Schemes keeps only active UP items', () => {
  assert.equal(SCHEMES[0].id, 'pm-surya-ghar-mudra');

  const allResults = filterSchemes(SCHEMES, 'all', '');
  assert.equal(allResults[0].id, 'pm-surya-ghar-mudra');

  const upResults = filterSchemes(SCHEMES, 'up', '');
  assert.equal(upResults.length, 1);
  assert.equal(upResults[0].id, 'up-edistrict-family-id');

  const hindiQuery = filterSchemes(SCHEMES, 'all', 'आधार');
  assert.equal(hindiQuery.length, 1);
  assert.equal(hindiQuery[0].id, 'aadhaar-pan-voter-hub');
});

test('validateFormAssist catches invalid inputs in both English and Hindi and accepts valid submissions', () => {
  const enErrors = validateFormAssist(
    { serviceId: '', fullName: 'A', whatsapp: '12345', email: 'bad-email', notes: '' },
    'en'
  );
  assert.ok(enErrors.serviceId);
  assert.ok(enErrors.fullName);
  assert.ok(enErrors.whatsapp);
  assert.ok(enErrors.email);

  const hiErrors = validateFormAssist(
    { serviceId: 'surya-mudra', fullName: 'Aarav', whatsapp: '1234567890', email: 'a@b.com', notes: '' },
    'hi'
  );
  assert.ok(hiErrors.whatsapp?.includes('10 अंकों'));

  const ok = validateFormAssist(
    {
      serviceId: 'surya-mudra',
      fullName: 'Aarav Sharma',
      whatsapp: '98765 43210',
      email: 'aarav@example.com',
      notes: 'Need help',
    },
    'en'
  );
  assert.deepEqual(ok, {});
});

test('buildAssistanceMailto, buildAssistanceWhatsAppOrderUrl, and buildWhatsAppShareUrl format proper URIs', () => {
  const mailto = buildAssistanceMailto(
    {
      serviceId: 'surya-mudra',
      fullName: 'Aarav Sharma',
      whatsapp: '9876543210',
      email: 'aarav@example.com',
      notes: 'Check docs',
    },
    'PM Surya Ghar / Mudra Loan Application',
    '₹49'
  );
  assert.ok(mailto.startsWith('mailto:royalrajawat247@gmail.com?subject='));
  assert.ok(mailto.includes('Aarav%20Sharma'));
  assert.ok(mailto.includes('9876543210'));
  assert.ok(mailto.includes(encodeURIComponent('₹49')));

  const orderWa = buildAssistanceWhatsAppOrderUrl(
    {
      serviceId: 'surya-mudra',
      fullName: 'Aarav Sharma',
      whatsapp: '9876543210',
      email: 'aarav@example.com',
      notes: 'Check docs',
    },
    'PM Surya Ghar / Mudra Loan Application',
    'en',
    '₹49'
  );
  assert.ok(orderWa.startsWith('https://wa.me/?text='));
  assert.ok(orderWa.includes('Aarav%20Sharma'));
  assert.ok(orderWa.includes('9876543210'));
  assert.ok(orderWa.includes(encodeURIComponent('₹49')));

  const waUrl = buildWhatsAppShareUrl('hi');
  assert.ok(waUrl.startsWith('https://wa.me/?text='));
});

test('offline cache loads defaults safely and persists state cleanly', async () => {
  const snap = loadLocalStorageSnapshot();
  assert.equal(snap.schemes.length, SCHEMES.length);
  assert.equal(snap.schemes[0].id, 'pm-surya-ghar-mudra');

  const cachedAt = await persistOfflineCache({
    schemes: SCHEMES,
    checkedDocs: { aadhaar: true, voter: true },
  });
  assert.ok(typeof cachedAt === 'number' && cachedAt > 0);
});

test('normalizeCachedSchemes strips removed legacy schemes and keeps active catalog order', () => {
  const legacySchemes = [
    {
      id: 'removed-legacy-welfare',
      category: 'up' as const,
      categoryLabel: { en: 'Old', hi: 'पुराना' },
      title: { en: 'Legacy Removed', hi: 'हटाया गया' },
      subtitle: { en: '', hi: '' },
      benefitSummary: { en: '', hi: '' },
      steps: { en: [], hi: [] },
      requiredDocs: { en: [], hi: [] },
      links: [],
      keywords: [],
    },
    ...SCHEMES.slice().reverse().map((s) => {
      const { requiredDocs: _omitted, ...rest } = s;
      return {
        ...rest,
        links: [{ label: { en: 'Old Link', hi: 'पुराना लिंक' }, url: 'https://legacy.example.com' }],
      };
    }),
  ];

  const normalized = normalizeCachedSchemes(legacySchemes);
  assert.equal(normalized.length, SCHEMES.length);
  assert.equal(normalized[0].id, 'pm-surya-ghar-mudra');
  assert.ok(!normalized.some((s) => s.id === 'removed-legacy-welfare'));
  for (let i = 0; i < normalized.length; i++) {
    assert.ok(Array.isArray(normalized[i].requiredDocs.en));
    assert.ok(normalized[i].requiredDocs.en.length > 0);
    assert.ok(Array.isArray(normalized[i].requiredDocs.hi));
    assert.ok(normalized[i].requiredDocs.hi.length > 0);
    assert.deepEqual(normalized[i].links, SCHEMES[i].links);
  }
});

test('Web Share payload builders produce complete bilingual payloads', () => {
  const appPayload = buildAppSharePayload('en', 'https://example.com');
  assert.equal(appPayload.url, 'https://example.com');
  assert.ok(appPayload.text.includes('RR Tech Labs'));

  const reqPayload = buildAssistanceSharePayload(
    {
      serviceId: 'surya-mudra',
      fullName: 'Priya Verma',
      whatsapp: '9876543210',
      email: 'priya@example.com',
      notes: 'Lucknow',
    },
    'PM Surya Ghar / Mudra Loan Application',
    'hi'
  );
  assert.ok(reqPayload.text.includes('Priya Verma'));
  assert.ok(reqPayload.text.includes('+91 9876543210'));
});

test('formatDocsForWhatsApp formats numbered checklist with portal link', () => {
  const formatted = formatDocsForWhatsApp(
    'PM Surya Ghar & Mudra Loan',
    ['Aadhaar Card', 'Electricity Bill'],
    'https://pmsuryaghar.gov.in/',
    'en'
  );
  assert.ok(formatted.includes('1. Aadhaar Card'));
  assert.ok(formatted.includes('2. Electricity Bill'));
  assert.ok(formatted.includes('https://pmsuryaghar.gov.in/'));
});

test('citizenHubStorage manages preferences defaults, application tracker, and form orders ledger', () => {
  assert.deepEqual(loadPreferences(), DEFAULT_PREFERENCES);

  let tracker = addTrackerEntry([], 'UP e-District', 'UP-2026-8812');
  assert.equal(tracker.length, 1);
  assert.equal(tracker[0].status, 'submitted');
  assert.equal(tracker[0].referenceNo, 'UP-2026-8812');

  const trackerId = tracker[0].id;
  tracker = cycleTrackerStatus(tracker, trackerId);
  assert.equal(tracker[0].status, 'in_review');
  tracker = cycleTrackerStatus(tracker, trackerId);
  assert.equal(tracker[0].status, 'approved');
  tracker = removeTrackerEntry(tracker, trackerId);
  assert.equal(tracker.length, 0);

  let ledger = appendFormOrderLedger([], {
    serviceId: 'surya-mudra',
    serviceLabel: 'PM Surya Ghar / Mudra Loan Application',
    serviceFee: '₹49',
    fullName: 'Rohan Kumar',
    whatsapp: '9876543210',
    email: 'rohan@example.com',
    notes: 'Priority',
    channel: 'email',
    receiptStatus: 'pending',
  });
  assert.equal(ledger.length, 1);
  assert.equal(ledger[0].receiptStatus, 'pending');

  const orderId = ledger[0].id;
  ledger = cycleOrderReceiptStatus(ledger, orderId);
  assert.equal(ledger[0].receiptStatus, 'whatsapp_sent');
  ledger = cycleOrderReceiptStatus(ledger, orderId);
  assert.equal(ledger[0].receiptStatus, 'receipt_received');
  ledger = removeFormOrderEntry(ledger, orderId);
  assert.equal(ledger.length, 0);
});

test('receipt generator formats bilingual text slip and HTML-escaped printable document', () => {
  const sampleItem = {
    id: 'trk-1734250000-ab12cd',
    label: 'UP e-District <Cert>',
    referenceNo: 'UP-2026-8812',
    status: 'approved' as const,
    savedAt: 1734250000000,
  };

  assert.equal(getReceiptVerificationCode(sampleItem), 'RR-AB12CD');

  const enSlip = formatApplicationReceiptText(sampleItem, 'en');
  assert.ok(enSlip.includes('RR-AB12CD'));
  assert.ok(enSlip.includes('UP-2026-8812'));
  assert.ok(enSlip.includes('Approved'));

  const hiSlip = formatApplicationReceiptText(sampleItem, 'hi');
  assert.ok(hiSlip.includes('स्वीकृत'));

  const html = buildPrintableReceiptHtml(sampleItem, 'en');
  assert.ok(html.includes('UP e-District &lt;Cert&gt;'));
  assert.ok(!html.includes('UP e-District <Cert>'));
  assert.ok(html.includes('UP-2026-8812'));
});

test('evaluateSchemeEligibility matches citizens accurately based on age, income, and occupation', () => {
  const farmerResult = evaluateSchemeEligibility({
    ageRange: '41-59',
    incomeRange: 'under_1l',
    occupation: 'farmer',
    stateResidency: 'up',
  });
  assert.equal(farmerResult.topMatches[0].schemeId, 'ayushman-pm-kisan');
  assert.ok(farmerResult.topMatches[0].matchScore >= 95);
  assert.ok(farmerResult.aiAdvice.en.includes('Uttar Pradesh'));
  assert.ok(farmerResult.estimatedAnnualBenefit.en.includes('5,06,000'));

  const studentResult = evaluateSchemeEligibility({
    ageRange: '18-25',
    incomeRange: '1l_2.5l',
    occupation: 'student',
    stateResidency: 'up',
  });
  const topIds = studentResult.topMatches.map((m) => m.schemeId);
  assert.ok(topIds.includes('sarkari-jobs-admit'));
  assert.ok(topIds.includes('up-edistrict-family-id'));

  const businessResult = evaluateSchemeEligibility({
    ageRange: '26-40',
    incomeRange: '2.5l_5l',
    occupation: 'business',
    stateResidency: 'up',
    specialNeed: 'loan',
  });
  assert.equal(businessResult.topMatches[0].schemeId, 'pm-surya-ghar-mudra');
  assert.ok(businessResult.topMatches[0].highlightReason.en.includes('Mudra'));

  const otherStateResult = evaluateSchemeEligibility({
    ageRange: '26-40',
    incomeRange: 'under_1l',
    occupation: 'worker',
    stateResidency: 'other',
  });
  assert.notEqual(otherStateResult.topMatches[0].schemeId, 'up-edistrict-family-id');
  assert.ok(otherStateResult.aiAdvice.en.includes('Central Government schemes'));
});

test('no fake or simulated deadline alert controls remain in src/', () => {
  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx|js|jsx|css)$/.test(entry.name) && entry.name !== 'logic.test.ts') out.push(full);
    }
    return out;
  };
  const forbidden = [
    'Send Test Alert',
    'Simulated daily alerts active',
    'Only 3 days remaining',
    'buildSampleDeadlineAlert',
    'Alert Channel:',
  ];
  for (const file of walk('src')) {
    const content = fs.readFileSync(file, 'utf8');
    for (const needle of forbidden) {
      assert.ok(!content.includes(needle), `Found forbidden simulated alert string "${needle}" in ${file}`);
    }
  }
});

test('filterSchemes applies quizFilter cleanly alongside category and search query', () => {
  const otherStateResults = filterSchemes(SCHEMES, 'all', '', {
    ageRange: '26-40',
    incomeRange: 'under_1l',
    occupation: 'worker',
    stateResidency: 'other',
  });
  assert.ok(!otherStateResults.some((s) => s.category === 'up'));
  assert.ok(otherStateResults.some((s) => s.id === 'pm-surya-ghar-mudra'));

  const seniorHighIncome = filterSchemes(SCHEMES, 'all', '', {
    ageRange: '60+',
    incomeRange: 'above_5l',
    occupation: 'senior_homemaker',
    stateResidency: 'up',
  });
  assert.ok(!seniorHighIncome.some((s) => s.id === 'sarkari-jobs-admit'));
  assert.ok(seniorHighIncome.some((s) => s.id === 'ayushman-pm-kisan'));

  const combinedWithCategory = filterSchemes(SCHEMES, 'central', 'Solar', {
    ageRange: '26-40',
    incomeRange: 'above_5l',
    occupation: 'business',
    stateResidency: 'other',
  });
  assert.equal(combinedWithCategory.length, 1);
  assert.equal(combinedWithCategory[0].id, 'pm-surya-ghar-mudra');
});

test('quiz input and filter state loaders fall back safely when localStorage is unavailable', () => {
  assert.deepEqual(loadSavedQuizInput(), DEFAULT_QUIZ_INPUT);
  assert.equal(loadQuizFilterActive(), null);
  saveQuizInput(DEFAULT_QUIZ_INPUT);
  saveQuizFilterActive(null);
});

test('enforces clean scheme catalog, 5/5 apps, updated social URLs, and clearRRLocalStorage', () => {
  const bannedPattern = new RegExp(['ka', 'mal'].join('') + '|' + ['cm-', 'ka', 'mal'].join('') + '|' + ['up-citizen', 'welfare'].join('-'), 'i');
  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx|js|jsx|html|css|json)$/.test(entry.name)) out.push(full);
    }
    return out;
  };
  for (const file of walk('src')) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(!bannedPattern.test(content), `Unexpected legacy reference in ${file}`);
  }

  assert.equal(FORM_SERVICE_OPTIONS[0].id, 'surya-mudra');
  assert.equal(UI_COPY.nav.tools.en, 'My Apps');
  assert.equal(UI_COPY.toolsTitle.en, 'RR Tech Labs Apps');

  assert.equal(FREE_TOOLS.length, 5);
  assert.ok(!FREE_TOOLS.some((tool) => tool.id === 'rr-digital-seva'));
  assert.ok(FREE_TOOLS.every((tool) => tool.url.startsWith('https://') && tool.url.includes('.web.app/')));
  assert.deepEqual(
    FREE_TOOLS.map((t) => [t.id, t.url]),
    [
      ['jobready-cv', 'https://jobready-resume-cv-maker.web.app/'],
      ['purepdf', 'https://purepdf-offline-pdf-scan-72f70.web.app/'],
      ['royal-vault', 'https://calculator-royal-vault.web.app/'],
      ['stylish-fonts', 'https://stylish-fonts-nicknames.web.app/'],
      ['billbook-gst', 'https://billbook-gst-udhaar-khata.web.app/'],
    ]
  );
  assert.equal(FREE_TOOLS.find((t) => t.id === 'stylish-fonts')?.url, APP_URLS['stylish-fonts']);
  assert.equal(FREE_TOOLS.find((t) => t.id === 'billbook-gst')?.url, APP_URLS['billbook-gst']);

  assert.ok(SOCIAL_URLS.instagram.includes('rrtech_labs_official?fqnt=M2Roa2lvM2JwbW0x'));
  assert.ok(SOCIAL_URLS.telegram.includes('t.me/rrtechlabs_official'));
  assert.ok(SOCIAL_URLS.whatsappChannel.includes('whatsapp.com/channel/0029VbAJ6Hf7j6gE2eUF6a2Z'));

  const removed: string[] = [];
  const fakeStorage = {
    removeItem(k: string) {
      removed.push(k);
    },
  };
  const count = clearRRLocalStorage(fakeStorage);
  assert.equal(count, RR_LOCAL_STORAGE_KEYS.length);
  assert.equal(removed.length, RR_LOCAL_STORAGE_KEYS.length);
});

test('documentChecklistSlip formats honest bilingual reminder slip without fake receipt cues', () => {
  const checked = { aadhaar: true, voter: false, bank: true, family: false };
  const fixedTs = 1734250000000;

  const enText = formatDocumentChecklistSlipText(checked, 'en', fixedTs, 'Aarav <Test>');
  assert.ok(enText.includes('Personal 4-Document Checklist'));
  assert.ok(enText.includes('Self-checked reminder list (Not a govt verification or receipt)'));
  assert.ok(enText.includes('2/4 Ticked'));
  assert.ok(enText.includes('[Ticked ✓] Aadhaar Card'));
  assert.ok(enText.includes('[Pending] Voter ID (EPIC)'));
  assert.ok(enText.includes('Aarav <Test>'));
  assert.ok(!enText.includes('RR-DOC-'));
  assert.ok(!enText.includes('VERIFIED'));
  assert.ok(!enText.includes('4/4 Verified'));

  const hiText = formatDocumentChecklistSlipText(checked, 'hi', fixedTs, 'आरव');
  assert.ok(hiText.includes('व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट'));
  assert.ok(hiText.includes('2/4 चिह्नित'));
  assert.ok(hiText.includes('चिह्नित ✓'));
  assert.ok(hiText.includes('बाकी'));
  assert.ok(!hiText.includes('RR-DOC-'));
  assert.ok(!hiText.includes('सत्यापित'));

  const html = buildPrintableDocumentChecklistHtml(checked, 'en', fixedTs, 'Aarav <Test>');
  assert.ok(html.includes('Aarav &lt;Test&gt;'));
  assert.ok(!html.includes('Aarav <Test>'));
  assert.ok(html.includes('Personal 4-Document Checklist'));
  assert.ok(html.includes('Self-checked reminder list (Not a govt verification or receipt)'));
  assert.ok(html.includes('Ticked ✓'));
  assert.ok(html.includes('Pending'));
  assert.ok(html.includes('2/4 Ticked'));
  assert.ok(html.includes('background: #000000'));
  assert.ok(!html.includes('RR-DOC-'));
  assert.ok(!html.includes('VERIFIED'));
  assert.ok(!html.includes('Verified ✓'));
});

test('FORM_SERVICE_OPTIONS maps all 6 services to their exact official portal URLs', () => {
  const expected: Record<string, string> = {
    'surya-mudra': 'https://pmsuryaghar.gov.in/',
    'sarkari-exam': 'https://upsssc.gov.in/',
    'ayushman-kisan': 'https://beneficiary.nha.gov.in/',
    'edistrict-family': 'https://edistrict.up.gov.in/',
    'rto-challan': 'https://parivahan.gov.in/',
    'id-cards': 'https://voters.eci.gov.in/',
  };
  assert.equal(FORM_SERVICE_OPTIONS.length, 6);
  for (const opt of FORM_SERVICE_OPTIONS) {
    assert.equal(opt.portalUrl, expected[opt.id], `Mismatch portalUrl for ${opt.id}`);
  }
});
