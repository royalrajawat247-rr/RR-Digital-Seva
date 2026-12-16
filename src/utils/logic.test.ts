import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHEMES } from '../data/schemes';
import {
  addTrackerEntry,
  appendFormOrderLedger,
  buildPrintableReceiptHtml,
  buildSampleDeadlineAlert,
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
  evaluateKamalEligibility,
  filterSchemes,
  formatDocsForWhatsApp,
  validateFormAssist,
} from './logic';
import {
  DEFAULT_ELIGIBILITY,
  loadLocalStorageSnapshot,
  normalizeCachedSchemes,
  persistOfflineCache,
} from './offlineCache';
import { buildAppSharePayload, buildAssistanceSharePayload } from './webShare';

test('cycleTheme rotates smoothly through cosmic -> leaves -> amoled -> cosmic', () => {
  assert.equal(cycleTheme('cosmic'), 'leaves');
  assert.equal(cycleTheme('leaves'), 'amoled');
  assert.equal(cycleTheme('amoled'), 'cosmic');
});

test('filterSchemes filters by category and bilingual search query', () => {
  const upResults = filterSchemes(SCHEMES, 'up', '');
  assert.equal(upResults.length, 2);
  assert.ok(upResults.some((s) => s.id === 'cm-kamal-yojana'));

  const kamalEn = filterSchemes(SCHEMES, 'all', 'Kamal');
  assert.equal(kamalEn.length, 1);
  assert.equal(kamalEn[0].id, 'cm-kamal-yojana');

  const hindiQuery = filterSchemes(SCHEMES, 'all', 'आधार');
  assert.equal(hindiQuery.length, 1);
  assert.equal(hindiQuery[0].id, 'aadhaar-pan-voter-hub');
});

test('evaluateKamalEligibility validates all three eligibility conditions', () => {
  const pass = evaluateKamalEligibility({
    isUPResident: true,
    age18Plus: true,
    annualIncomeWithinLimit: true,
  });
  assert.equal(pass.eligible, true);

  const fail = evaluateKamalEligibility({
    isUPResident: false,
    age18Plus: true,
    annualIncomeWithinLimit: true,
  });
  assert.equal(fail.eligible, false);
  assert.match(fail.detail.en, /Uttar Pradesh residency/);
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
    { serviceId: 'cm-kamal', fullName: 'Aarav', whatsapp: '1234567890', email: 'a@b.com', notes: '' },
    'hi'
  );
  assert.ok(hiErrors.whatsapp?.includes('10 अंकों'));

  const ok = validateFormAssist(
    {
      serviceId: 'cm-kamal',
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
      serviceId: 'cm-kamal',
      fullName: 'Aarav Sharma',
      whatsapp: '9876543210',
      email: 'aarav@example.com',
      notes: 'Check docs',
    },
    'CM Kamal Yojana (UP) Guidance',
    '₹49'
  );
  assert.ok(mailto.startsWith('mailto:royalrajawat247@gmail.com?subject='));
  assert.ok(mailto.includes('Aarav%20Sharma'));
  assert.ok(mailto.includes('9876543210'));
  assert.ok(mailto.includes(encodeURIComponent('₹49')));

  const orderWa = buildAssistanceWhatsAppOrderUrl(
    {
      serviceId: 'cm-kamal',
      fullName: 'Aarav Sharma',
      whatsapp: '9876543210',
      email: 'aarav@example.com',
      notes: 'Check docs',
    },
    'CM Kamal Yojana (UP) Guidance',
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
  assert.deepEqual(snap.eligibility, DEFAULT_ELIGIBILITY);

  const cachedAt = await persistOfflineCache({
    schemes: SCHEMES,
    checkedDocs: { aadhaar: true, voter: true },
    eligibility: DEFAULT_ELIGIBILITY,
  });
  assert.ok(typeof cachedAt === 'number' && cachedAt > 0);
});

test('normalizeCachedSchemes backfills missing requiredDocs and canonical links for legacy cache items', () => {
  const legacySchemes = SCHEMES.map((s) => {
    const { requiredDocs: _omitted, ...rest } = s;
    return {
      ...rest,
      links: [{ label: { en: 'Old Link', hi: 'पुराना लिंक' }, url: 'https://legacy.example.com' }],
    };
  });

  const normalized = normalizeCachedSchemes(legacySchemes);
  assert.equal(normalized.length, SCHEMES.length);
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
      serviceId: 'cm-kamal',
      fullName: 'Priya Verma',
      whatsapp: '9876543210',
      email: 'priya@example.com',
      notes: 'Lucknow',
    },
    'CM Kamal Yojana (UP) Guidance',
    'hi'
  );
  assert.ok(reqPayload.text.includes('Priya Verma'));
  assert.ok(reqPayload.text.includes('+91 9876543210'));
});

test('formatDocsForWhatsApp formats numbered checklist with portal link', () => {
  const formatted = formatDocsForWhatsApp(
    'CM Kamal Yojana (UP)',
    ['Aadhaar Card', 'Voter ID'],
    'https://up.gov.in',
    'en'
  );
  assert.ok(formatted.includes('1. Aadhaar Card'));
  assert.ok(formatted.includes('2. Voter ID'));
  assert.ok(formatted.includes('https://up.gov.in'));
});

test('citizenHubStorage manages preferences defaults, application tracker, and form orders ledger', () => {
  assert.deepEqual(loadPreferences(), DEFAULT_PREFERENCES);

  let tracker = addTrackerEntry([], 'CM Kamal Yojana', 'UP-2026-8812');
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
    serviceId: 'cm-kamal',
    serviceLabel: 'CM Kamal Yojana (UP) Guidance',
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
    label: 'CM Kamal <Yojana>',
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
  assert.ok(html.includes('CM Kamal &lt;Yojana&gt;'));
  assert.ok(!html.includes('CM Kamal <Yojana>'));
  assert.ok(html.includes('UP-2026-8812'));
});

test('evaluateSchemeEligibility matches citizens accurately based on age, income, and occupation', () => {
  // Test 1: UP Farmer with income under 1L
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

  // Test 2: UP Student (Youth 18-25)
  const studentResult = evaluateSchemeEligibility({
    ageRange: '18-25',
    incomeRange: '1l_2.5l',
    occupation: 'student',
    stateResidency: 'up',
  });
  const topIds = studentResult.topMatches.map((m) => m.schemeId);
  assert.ok(topIds.includes('sarkari-jobs-admit'));
  assert.ok(topIds.includes('cm-kamal-yojana'));

  // Test 3: Small business owner looking for credit
  const businessResult = evaluateSchemeEligibility({
    ageRange: '26-40',
    incomeRange: '2.5l_5l',
    occupation: 'business',
    stateResidency: 'up',
    specialNeed: 'loan',
  });
  assert.equal(businessResult.topMatches[0].schemeId, 'pm-surya-ghar-mudra');
  assert.ok(businessResult.topMatches[0].highlightReason.en.includes('Mudra'));

  // Test 4: Other state resident (Non-UP)
  const otherStateResult = evaluateSchemeEligibility({
    ageRange: '26-40',
    incomeRange: 'under_1l',
    occupation: 'worker',
    stateResidency: 'other',
  });
  // Central schemes should rank higher than UP-specific schemes
  assert.notEqual(otherStateResult.topMatches[0].schemeId, 'cm-kamal-yojana');
  assert.ok(otherStateResult.aiAdvice.en.includes('Central Government schemes'));
});

test('buildSampleDeadlineAlert formats simulated WhatsApp and SMS deadline notices', () => {
  const waAlert = buildSampleDeadlineAlert('whatsapp', 'en');
  assert.ok(waAlert.directUrl.startsWith('https://wa.me/?text='));
  assert.ok(waAlert.messageText.includes('CM Kamal Yojana'));
  assert.ok(waAlert.messageText.includes('days remaining'));

  const smsAlert = buildSampleDeadlineAlert('sms', 'hi');
  assert.ok(smsAlert.directUrl.startsWith('sms:?body='));
  assert.ok(smsAlert.messageText.includes('मुख्यमंत्री कमल योजना'));
  assert.ok(smsAlert.messageText.includes('दैनिक योजना डेडलाइन अलर्ट'));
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
  assert.ok(!seniorHighIncome.some((s) => s.id === 'cm-kamal-yojana'));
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




