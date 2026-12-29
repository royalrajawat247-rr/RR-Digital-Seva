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

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function downloadDocumentChecklistSlip(
  checkedDocs: Record<string, boolean>,
  lang: Language,
  generatedAt = Date.now(),
  applicantName = ''
): Promise<'png' | 'html'> {
  const summary = buildDocumentChecklistSummary(checkedDocs, lang, generatedAt, applicantName);
  const formattedDate = new Date(summary.generatedAt).toLocaleString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const cleanName = applicantName.trim();
  const baseName = `rr-4-document-slip-${summary.code.toLowerCase()}`;

  // Attempt high-contrast PNG checklist slip via Canvas (works smoothly on Android Chrome even if print() is blocked)
  if (typeof document !== 'undefined') {
    try {
      const width = 900;
      const height = cleanName ? 780 : 720;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (ctx && typeof canvas.toBlob === 'function') {
        // Pure AMOLED crisp white-slip outer card on dark subtle margin
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, width, height);

        const pad = 28;
        const cardX = pad;
        const cardY = pad;
        const cardW = width - pad * 2;
        const cardH = height - pad * 2;

        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();

        // Top vibrant accent bar
        const grad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
        grad.addColorStop(0, '#38BDF8');
        grad.addColorStop(0.35, '#C084FC');
        grad.addColorStop(0.68, '#FB923C');
        grad.addColorStop(1, '#34D399');
        ctx.fillStyle = grad;
        ctx.fillRect(cardX + 2, cardY + 2, cardW - 4, 12);

        // Header
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
        ctx.fillText('RR Digital Seva • RR Tech Labs', cardX + 34, cardY + 68);

        ctx.fillStyle = '#475569';
        ctx.font = '600 18px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          lang === 'hi'
            ? '4-दस्तावेज़ सत्यापन स्लिप (स्व-सत्यापित)'
            : '4-Document Readiness Slip (Self-Verified)',
          cardX + 34,
          cardY + 98
        );

        // Reference code pill
        ctx.font = 'bold 17px monospace';
        const codeW = ctx.measureText(summary.code).width + 26;
        drawRoundedRect(ctx, cardX + cardW - codeW - 34, cardY + 42, codeW, 38, 8);
        ctx.fillStyle = '#f1f5f9';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#cbd5e1';
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(summary.code, cardX + cardW - codeW - 21, cardY + 67);

        // Dashed divider
        ctx.save();
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cardX + 34, cardY + 122);
        ctx.lineTo(cardX + cardW - 34, cardY + 122);
        ctx.stroke();
        ctx.restore();

        // Meta row
        let cursorY = cardY + 158;
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
        ctx.fillText(lang === 'hi' ? 'तैयारी स्थिति' : 'READINESS STATUS', cardX + 34, cursorY);
        ctx.fillText(lang === 'hi' ? 'दिनांक व समय' : 'GENERATED ON', cardX + 430, cursorY);

        cursorY += 28;
        ctx.fillStyle = summary.verifiedCount === summary.totalCount ? '#059669' : '#b45309';
        ctx.font = 'bold 23px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          `${summary.verifiedCount}/${summary.totalCount} ${lang === 'hi' ? 'दस्तावेज़ तैयार' : 'Ready'}`,
          cardX + 34,
          cursorY
        );
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
        ctx.fillText(formattedDate, cardX + 430, cursorY);

        if (cleanName) {
          cursorY += 40;
          ctx.fillStyle = '#64748b';
          ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
          ctx.fillText(lang === 'hi' ? 'आवेदक नाम' : 'APPLICANT NAME', cardX + 34, cursorY);
          cursorY += 26;
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 21px system-ui, -apple-system, sans-serif';
          ctx.fillText(cleanName.slice(0, 48), cardX + 34, cursorY);
        }

        // Document rows
        cursorY += 38;
        for (let i = 0; i < summary.items.length; i++) {
          const item = summary.items[i];
          const rowH = 82;
          drawRoundedRect(ctx, cardX + 34, cursorY, cardW - 68, rowH, 12);
          ctx.fillStyle = item.verified ? '#ecfdf5' : '#fffbeb';
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = item.verified ? '#6ee7b7' : '#fcd34d';
          ctx.stroke();

          // Check badge circle
          ctx.beginPath();
          ctx.arc(cardX + 68, cursorY + rowH / 2, 18, 0, Math.PI * 2);
          ctx.fillStyle = item.verified ? '#10b981' : '#f59e0b';
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 20px system-ui, sans-serif';
          ctx.fillText(item.verified ? '✓' : '!', cardX + 61, cursorY + rowH / 2 + 7);

          // Text
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
          ctx.fillText(`${i + 1}. ${item.label}`, cardX + 102, cursorY + 34);

          ctx.fillStyle = '#475569';
          ctx.font = '500 16px system-ui, -apple-system, sans-serif';
          ctx.fillText(item.hint, cardX + 102, cursorY + 60);

          // Status badge
          const statusLabel = item.verified
            ? lang === 'hi'
              ? 'सत्यापित ✓'
              : 'VERIFIED ✓'
            : lang === 'hi'
              ? 'लंबित'
              : 'PENDING';
          ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
          const sw = ctx.measureText(statusLabel).width + 24;
          drawRoundedRect(ctx, cardX + cardW - 34 - sw - 16, cursorY + 23, sw, 36, 8);
          ctx.fillStyle = item.verified ? '#065f46' : '#92400e';
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillText(statusLabel, cardX + cardW - 34 - sw - 4, cursorY + 47);

          cursorY += rowH + 14;
        }

        // Footer note
        ctx.fillStyle = '#475569';
        ctx.font = '500 14px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          lang === 'hi'
            ? 'यह डिवाइस पर तैयार स्व-सत्यापन स्लिप है (सरकारी रसीद नहीं)। RR Digital Seva • RR Tech Labs'
            : 'Self-verified checklist slip generated locally (not a govt receipt). RR Digital Seva • RR Tech Labs',
          cardX + 34,
          cardY + cardH - 36
        );

        const pngBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((blob) => resolve(blob), 'image/png')
        );
        if (pngBlob) {
          triggerBlobDownload(pngBlob, `${baseName}.png`);
          return 'png';
        }
      }
    } catch {
      // Fall through to HTML slip download
    }
  }

  // Fallback: always-downloadable HTML slip
  const html = buildPrintableDocumentChecklistHtml(
    checkedDocs,
    lang,
    summary.generatedAt,
    applicantName
  );
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerBlobDownload(blob, `${baseName}.html`);
  return 'html';
}
