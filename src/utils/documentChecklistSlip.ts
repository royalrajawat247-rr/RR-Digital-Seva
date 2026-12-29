import { UP_MANDATORY_DOCUMENTS } from '../data/schemes';
import { Language } from '../types';

export interface DocumentChecklistSlipItem {
  id: string;
  label: string;
  hint: string;
  verified: boolean;
}

export interface DocumentChecklistSlipSummary {
  code: string;
  generatedAt: number;
  verifiedCount: number;
  totalCount: number;
  items: DocumentChecklistSlipItem[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildDocumentChecklistSummary(
  checkedDocs: Record<string, boolean>,
  lang: Language,
  generatedAt = Date.now(),
  applicantLabel?: string
): DocumentChecklistSlipSummary {
  const items: DocumentChecklistSlipItem[] = UP_MANDATORY_DOCUMENTS.map((doc) => ({
    id: doc.id,
    label: doc.label[lang],
    hint: doc.hint[lang],
    verified: Boolean(checkedDocs[doc.id]),
  }));

  const verifiedCount = items.filter((item) => item.verified).length;
  const suffix = String(generatedAt).slice(-6).padStart(6, '0');
  const tag = applicantLabel?.trim()
    ? applicantLabel.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || 'DOC'
    : 'DOC';

  return {
    code: `RR-${tag}-${suffix}`,
    generatedAt,
    verifiedCount,
    totalCount: items.length,
    items,
  };
}

export function formatDocumentChecklistSlipText(
  checkedDocs: Record<string, boolean>,
  lang: Language,
  generatedAt = Date.now(),
  applicantName = ''
): string {
  const summary = buildDocumentChecklistSummary(checkedDocs, lang, generatedAt, applicantName);
  const formattedDate = new Date(summary.generatedAt).toLocaleString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const cleanName = applicantName.trim();

  if (lang === 'hi') {
    const lines = [
      'RR Digital Seva • 4-दस्तावेज़ सत्यापन स्लिप',
      'प्रकाशक: RR Tech Labs',
      `संदर्भ कोड: ${summary.code}`,
      ...(cleanName ? [`आवेदक नाम: ${cleanName}`] : []),
      `तैयार दस्तावेज़: ${summary.verifiedCount}/${summary.totalCount}`,
      `दिनांक व समय: ${formattedDate}`,
      '',
      ...summary.items.map(
        (item, idx) =>
          `${idx + 1}. [${item.verified ? 'सत्यापित' : 'लंबित'}] ${item.label} — ${item.hint}`
      ),
      '',
      'नोट: यह आपके डिवाइस पर बनी स्व-सत्यापन संदर्भ स्लिप है। आवेदन के समय संबंधित आधिकारिक .gov.in पोर्टल की शर्तें लागू होंगी।',
    ];
    return lines.join('\n');
  }

  const lines = [
    'RR Digital Seva • 4-Document Verification Slip',
    'Publisher: RR Tech Labs',
    `Reference Code: ${summary.code}`,
    ...(cleanName ? [`Applicant Name: ${cleanName}`] : []),
    `Readiness Status: ${summary.verifiedCount}/${summary.totalCount} Ready`,
    `Generated On: ${formattedDate}`,
    '',
    ...summary.items.map(
      (item, idx) =>
        `${idx + 1}. [${item.verified ? 'VERIFIED' : 'PENDING'}] ${item.label} — ${item.hint}`
    ),
    '',
    'Note: Self-verified checklist summary prepared on your device. Official eligibility and rules apply on respective .gov.in portals.',
  ];
  return lines.join('\n');
}

export function buildPrintableDocumentChecklistHtml(
  checkedDocs: Record<string, boolean>,
  lang: Language,
  generatedAt = Date.now(),
  applicantName = ''
): string {
  const summary = buildDocumentChecklistSummary(checkedDocs, lang, generatedAt, applicantName);
  const formattedDate = new Date(summary.generatedAt).toLocaleString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const cleanName = applicantName.trim();
  const title =
    lang === 'hi'
      ? 'RR Digital Seva — 4-दस्तावेज़ सत्यापन स्लिप'
      : 'RR Digital Seva — 4-Document Verification Slip';
  const rowsHtml = summary.items
    .map(
      (item, idx) => `
      <tr>
        <td class="idx">${idx + 1}</td>
        <td>
          <div class="doc-name">${escapeHtml(item.label)}</div>
          <div class="doc-hint">${escapeHtml(item.hint)}</div>
        </td>
        <td class="status ${item.verified ? 'ok' : 'wait'}">${
          item.verified
            ? lang === 'hi'
              ? 'सत्यापित ✓'
              : 'Verified ✓'
            : lang === 'hi'
              ? 'लंबित'
              : 'Pending'
        }</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} (${escapeHtml(summary.code)})</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }
    .slip { max-width: 600px; margin: 0 auto; background: #ffffff; border: 2px solid #0f172a; border-radius: 12px; padding: 24px; }
    .header { border-bottom: 1.5px dashed #94a3b8; padding-bottom: 12px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .brand { font-weight: 800; font-size: 18px; }
    .sub { font-size: 12px; color: #475569; margin-top: 2px; }
    .code { font-family: monospace; font-weight: 700; font-size: 12px; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 4px 8px; border-radius: 6px; white-space: nowrap; }
    .meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 16px; margin-bottom: 16px; font-size: 13px; }
    .meta-label { color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
    .meta-val { font-weight: 700; margin-top: 1px; word-break: break-word; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 9px 10px; text-align: left; vertical-align: middle; }
    th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #334155; }
    .idx { width: 32px; text-align: center; font-weight: 700; color: #475569; }
    .doc-name { font-weight: 700; color: #0f172a; }
    .doc-hint { font-size: 11.5px; color: #475569; margin-top: 2px; }
    .status { width: 104px; text-align: center; font-weight: 700; font-size: 12px; white-space: nowrap; }
    .status.ok { color: #065f46; background: #ecfdf5; }
    .status.wait { color: #92400e; background: #fffbeb; }
    .note { margin-top: 16px; font-size: 11px; color: #475569; line-height: 1.5; border-top: 1px dashed #cbd5e1; padding-top: 10px; }
    @media print { body { background: #fff; padding: 0; } .slip { border-width: 1.5px; } }
  </style>
</head>
<body>
  <article class="slip">
    <div class="header">
      <div>
        <div class="brand">RR Digital Seva</div>
        <div class="sub">${lang === 'hi' ? '4-दस्तावेज़ सत्यापन स्लिप • RR Tech Labs' : '4-Document Verification Slip • RR Tech Labs'}</div>
      </div>
      <span class="code">${escapeHtml(summary.code)}</span>
    </div>
    <div class="meta">
      <div>
        <div class="meta-label">${lang === 'hi' ? 'तैयारी स्थिति' : 'Readiness'}</div>
        <div class="meta-val">${summary.verifiedCount}/${summary.totalCount} ${lang === 'hi' ? 'दस्तावेज़ तैयार' : 'Verified'}</div>
      </div>
      <div>
        <div class="meta-label">${lang === 'hi' ? 'दिनांक व समय' : 'Generated On'}</div>
        <div class="meta-val">${escapeHtml(formattedDate)}</div>
      </div>
      ${
        cleanName
          ? `<div style="grid-column: span 2;">
        <div class="meta-label">${lang === 'hi' ? 'आवेदक नाम' : 'Applicant Name'}</div>
        <div class="meta-val">${escapeHtml(cleanName)}</div>
      </div>`
          : ''
      }
    </div>
    <table>
      <thead>
        <tr>
          <th class="idx">#</th>
          <th>${lang === 'hi' ? 'दस्तावेज़' : 'Document'}</th>
          <th class="status">${lang === 'hi' ? 'स्थिति' : 'Status'}</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <p class="note">${
      lang === 'hi'
        ? 'यह आपके डिवाइस पर तैयार की गई स्व-सत्यापन संदर्भ स्लिप है। यह कोई सरकारी रसीद नहीं है; आधिकारिक प्रक्रिया संबंधित .gov.in पोर्टल पर मान्य होगी।'
        : 'Self-verified document readiness slip generated locally on your device. This is not a government receipt; official requirements apply on respective .gov.in portals.'
    }</p>
  </article>
</body>
</html>`;
}
