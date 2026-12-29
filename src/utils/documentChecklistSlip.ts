import { UP_MANDATORY_DOCUMENTS } from '../data/schemes';
import { Language } from '../types';

export interface DocumentChecklistSlipItem {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
}

export interface DocumentChecklistSlipSummary {
  generatedAt: number;
  tickedCount: number;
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
  generatedAt = Date.now()
): DocumentChecklistSlipSummary {
  const items: DocumentChecklistSlipItem[] = UP_MANDATORY_DOCUMENTS.map((doc) => ({
    id: doc.id,
    label: doc.label[lang],
    hint: doc.hint[lang],
    checked: Boolean(checkedDocs[doc.id]),
  }));

  const tickedCount = items.filter((item) => item.checked).length;

  return {
    generatedAt,
    tickedCount,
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
  const summary = buildDocumentChecklistSummary(checkedDocs, lang, generatedAt);
  const formattedDate = new Date(summary.generatedAt).toLocaleString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const cleanName = applicantName.trim();

  if (lang === 'hi') {
    const lines = [
      'व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट',
      'स्व-जांची गई अनुस्मारक सूची (यह सरकारी सत्यापन या रसीद नहीं है)',
      'RR Digital Seva • RR Tech Labs',
      ...(cleanName ? [`नाम: ${cleanName}`] : []),
      `चिह्नित: ${summary.tickedCount}/${summary.totalCount} चिह्नित`,
      `दिनांक: ${formattedDate}`,
      '',
      ...summary.items.map(
        (item, idx) =>
          `${idx + 1}. [${item.checked ? 'चिह्नित ✓' : 'बाकी'}] ${item.label} — ${item.hint}`
      ),
      '',
      'नोट: यह केवल व्यक्तिगत तैयारी अनुस्मारक सूची है। आधिकारिक मानदंड संबंधित .gov.in पोर्टल पर लागू होंगे।',
    ];
    return lines.join('\n');
  }

  const lines = [
    'Personal 4-Document Checklist',
    'Self-checked reminder list (Not a govt verification or receipt)',
    'RR Digital Seva • RR Tech Labs',
    ...(cleanName ? [`Name: ${cleanName}`] : []),
    `Progress: ${summary.tickedCount}/${summary.totalCount} Ticked`,
    `Date: ${formattedDate}`,
    '',
    ...summary.items.map(
      (item, idx) =>
        `${idx + 1}. [${item.checked ? 'Ticked ✓' : 'Pending'}] ${item.label} — ${item.hint}`
    ),
    '',
    'Note: Personal self-checked reminder list only. Not a government verification, certificate, or receipt.',
  ];
  return lines.join('\n');
}

export function buildPrintableDocumentChecklistHtml(
  checkedDocs: Record<string, boolean>,
  lang: Language,
  generatedAt = Date.now(),
  applicantName = ''
): string {
  const summary = buildDocumentChecklistSummary(checkedDocs, lang, generatedAt);
  const formattedDate = new Date(summary.generatedAt).toLocaleString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const cleanName = applicantName.trim();
  const title =
    lang === 'hi' ? 'व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट' : 'Personal 4-Document Checklist';
  const subtitle =
    lang === 'hi'
      ? 'स्व-जांची गई अनुस्मारक सूची (यह सरकारी सत्यापन या रसीद नहीं है)'
      : 'Self-checked reminder list (Not a govt verification or receipt)';

  const rowsHtml = summary.items
    .map(
      (item, idx) => `
      <div class="row ${item.checked ? 'done' : 'wait'}">
        <div class="row-left">
          <span class="idx">${idx + 1}</span>
          <div>
            <div class="doc-name">${escapeHtml(item.label)}</div>
            <div class="doc-hint">${escapeHtml(item.hint)}</div>
          </div>
        </div>
        <span class="badge ${item.checked ? 'ok' : 'pending'}">${
          item.checked
            ? lang === 'hi'
              ? 'चिह्नित ✓'
              : 'Ticked ✓'
            : lang === 'hi'
              ? 'बाकी'
              : 'Pending'
        }</span>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} — RR Digital Seva</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #000000; color: #f8fafc; margin: 0; padding: 24px; }
    .slip { max-width: 600px; margin: 0 auto; background: rgba(10, 12, 18, 0.96); border: 1px solid rgba(192, 132, 252, 0.45); border-radius: 16px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.85); }
    .accent { height: 6px; background: linear-gradient(90deg, #38BDF8 0%, #C084FC 35%, #FB923C 68%, #34D399 100%); }
    .inner { padding: 22px; }
    .brand { font-weight: 800; font-size: 20px; background: linear-gradient(90deg, #38BDF8, #C084FC, #FB923C, #34D399); -webkit-background-clip: text; color: transparent; }
    .sub { font-size: 12px; color: #cbd5e1; margin-top: 4px; }
    .meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 16px; margin: 16px 0; padding: 12px 0; border-top: 1px dashed rgba(255,255,255,0.18); border-bottom: 1px dashed rgba(255,255,255,0.18); font-size: 13px; }
    .meta-label { color: #94a3b8; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; }
    .meta-val { font-weight: 700; margin-top: 2px; color: #f8fafc; word-break: break-word; }
    .meta-val.done { color: #34D399; }
    .rows { display: flex; flex-direction: column; gap: 10px; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.03); }
    .row.done { border-color: rgba(52, 211, 153, 0.42); background: rgba(52, 211, 153, 0.08); }
    .row-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .idx { width: 24px; height: 24px; border-radius: 9999px; background: rgba(255,255,255,0.08); display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; color: #cbd5e1; shrink: 0; }
    .doc-name { font-weight: 700; color: #f8fafc; font-size: 13.5px; }
    .doc-hint { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
    .badge { padding: 4px 10px; border-radius: 8px; font-weight: 700; font-size: 11px; white-space: nowrap; }
    .badge.ok { color: #a7f3d0; background: rgba(16, 185, 129, 0.22); border: 1px solid rgba(52, 211, 153, 0.45); }
    .badge.pending { color: #fde68a; background: rgba(251, 146, 60, 0.16); border: 1px solid rgba(251, 146, 60, 0.38); }
    .note { margin-top: 16px; font-size: 11px; color: #94a3b8; line-height: 1.5; border-top: 1px dashed rgba(255,255,255,0.16); padding-top: 12px; }
    @media print { body { background: #000000; padding: 0; } }
  </style>
</head>
<body>
  <article class="slip">
    <div class="accent"></div>
    <div class="inner">
      <div class="brand">${escapeHtml(title)}</div>
      <div class="sub">${escapeHtml(subtitle)}</div>
      <div class="meta">
        <div>
          <div class="meta-label">${lang === 'hi' ? 'प्रगति' : 'Progress'}</div>
          <div class="meta-val ${summary.tickedCount === summary.totalCount ? 'done' : ''}">${summary.tickedCount}/${summary.totalCount} ${lang === 'hi' ? 'चिह्नित' : 'Ticked'}</div>
        </div>
        <div>
          <div class="meta-label">${lang === 'hi' ? 'दिनांक व समय' : 'Date'}</div>
          <div class="meta-val">${escapeHtml(formattedDate)}</div>
        </div>
        ${
          cleanName
            ? `<div style="grid-column: span 2;">
          <div class="meta-label">${lang === 'hi' ? 'व्यक्तिगत नाम' : 'Name'}</div>
          <div class="meta-val">${escapeHtml(cleanName)}</div>
        </div>`
            : ''
        }
      </div>
      <div class="rows">${rowsHtml}</div>
      <p class="note">RR Digital Seva • RR Tech Labs — ${
        lang === 'hi'
          ? 'यह केवल आपकी व्यक्तिगत अनुस्मारक सूची है; सरकारी सत्यापन या रसीद नहीं है।'
          : 'Personal self-checked reminder list only. Not a government verification or receipt.'
      }</p>
    </div>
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
  const summary = buildDocumentChecklistSummary(checkedDocs, lang, generatedAt);
  const formattedDate = new Date(summary.generatedAt).toLocaleString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const cleanName = applicantName.trim();
  const baseName = 'personal-4-document-checklist';

  // Pure AMOLED Black (#000000) smoked-glass PNG slip
  if (typeof document !== 'undefined') {
    try {
      const width = 900;
      const height = cleanName ? 790 : 725;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (ctx && typeof canvas.toBlob === 'function') {
        // Pure AMOLED Black canvas background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);

        const pad = 26;
        const cardX = pad;
        const cardY = pad;
        const cardW = width - pad * 2;
        const cardH = height - pad * 2;

        // Multi-color gradient outer rim (#38BDF8 -> #C084FC -> #FB923C -> #34D399)
        const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
        borderGrad.addColorStop(0, '#38BDF8');
        borderGrad.addColorStop(0.35, '#C084FC');
        borderGrad.addColorStop(0.68, '#FB923C');
        borderGrad.addColorStop(1, '#34D399');

        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
        ctx.fillStyle = '#0a0c12';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = borderGrad;
        ctx.stroke();

        // Top multi-color gradient header accent bar clipped flush inside rounded card corners
        const accentGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
        accentGrad.addColorStop(0, '#38BDF8');
        accentGrad.addColorStop(0.35, '#C084FC');
        accentGrad.addColorStop(0.68, '#FB923C');
        accentGrad.addColorStop(1, '#34D399');
        ctx.save();
        drawRoundedRect(ctx, cardX + 1, cardY + 1, cardW - 2, cardH - 2, 23);
        ctx.clip();
        ctx.fillStyle = accentGrad;
        ctx.fillRect(cardX, cardY, cardW, 10);
        ctx.restore();

        // Header title with vibrant multi-color gradient
        const titleGrad = ctx.createLinearGradient(cardX + 36, cardY + 40, cardX + 580, cardY + 80);
        titleGrad.addColorStop(0, '#38BDF8');
        titleGrad.addColorStop(0.38, '#C084FC');
        titleGrad.addColorStop(0.72, '#FB923C');
        titleGrad.addColorStop(1, '#34D399');
        ctx.fillStyle = titleGrad;
        ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          lang === 'hi' ? 'व्यक्तिगत 4-दस्तावेज़ चेकलिस्ट' : 'Personal 4-Document Checklist',
          cardX + 36,
          cardY + 72
        );

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 18px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          lang === 'hi'
            ? 'स्व-जांची गई अनुस्मारक सूची (यह सरकारी सत्यापन या रसीद नहीं है)'
            : 'Self-checked reminder list (Not a govt verification or receipt)',
          cardX + 36,
          cardY + 104
        );

        // Dashed subtle glass divider
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cardX + 36, cardY + 130);
        ctx.lineTo(cardX + cardW - 36, cardY + 130);
        ctx.stroke();
        ctx.restore();

        // Meta row
        let cursorY = cardY + 164;
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
        ctx.fillText(lang === 'hi' ? 'प्रगति' : 'PROGRESS', cardX + 36, cursorY);
        ctx.fillText(lang === 'hi' ? 'दिनांक व समय' : 'DATE', cardX + 430, cursorY);

        cursorY += 28;
        ctx.fillStyle = summary.tickedCount === summary.totalCount ? '#34D399' : '#FB923C';
        ctx.font = 'bold 23px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          `${summary.tickedCount}/${summary.totalCount} ${lang === 'hi' ? 'चिह्नित' : 'Ticked'}`,
          cardX + 36,
          cursorY
        );
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
        ctx.fillText(formattedDate, cardX + 430, cursorY);

        if (cleanName) {
          cursorY += 42;
          ctx.fillStyle = '#94a3b8';
          ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
          ctx.fillText(lang === 'hi' ? 'नाम' : 'NAME', cardX + 36, cursorY);
          cursorY += 26;
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 21px system-ui, -apple-system, sans-serif';
          ctx.fillText(cleanName.slice(0, 48), cardX + 36, cursorY);
        }

        // Document rows on translucent dark smoked glass
        cursorY += 38;
        for (let i = 0; i < summary.items.length; i++) {
          const item = summary.items[i];
          const rowH = 82;
          drawRoundedRect(ctx, cardX + 36, cursorY, cardW - 72, rowH, 14);
          ctx.fillStyle = item.checked ? 'rgba(52, 211, 153, 0.11)' : 'rgba(255, 255, 255, 0.04)';
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = item.checked
            ? 'rgba(52, 211, 153, 0.45)'
            : 'rgba(255, 255, 255, 0.14)';
          ctx.stroke();

          // Check badge circle
          ctx.beginPath();
          ctx.arc(cardX + 70, cursorY + rowH / 2, 17, 0, Math.PI * 2);
          ctx.fillStyle = item.checked ? 'rgba(16, 185, 129, 0.25)' : 'rgba(251, 146, 60, 0.2)';
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = item.checked ? '#34D399' : '#FB923C';
          ctx.stroke();
          ctx.fillStyle = item.checked ? '#6EE7B7' : '#FDBA74';
          ctx.font = 'bold 19px system-ui, sans-serif';
          ctx.fillText(item.checked ? '✓' : '·', cardX + 63, cursorY + rowH / 2 + 7);

          // Label + hint
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 21px system-ui, -apple-system, sans-serif';
          ctx.fillText(`${i + 1}. ${item.label}`, cardX + 104, cursorY + 34);

          ctx.fillStyle = '#94a3b8';
          ctx.font = '500 16px system-ui, -apple-system, sans-serif';
          ctx.fillText(item.hint, cardX + 104, cursorY + 60);

          // Ticked / Pending pill
          const statusLabel = item.checked
            ? lang === 'hi'
              ? 'चिह्नित ✓'
              : 'Ticked ✓'
            : lang === 'hi'
              ? 'बाकी'
              : 'Pending';
          ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
          const sw = ctx.measureText(statusLabel).width + 26;
          drawRoundedRect(ctx, cardX + cardW - 36 - sw - 16, cursorY + 23, sw, 36, 9);
          ctx.fillStyle = item.checked ? 'rgba(16, 185, 129, 0.24)' : 'rgba(251, 146, 60, 0.16)';
          ctx.fill();
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = item.checked ? 'rgba(52, 211, 153, 0.55)' : 'rgba(251, 146, 60, 0.45)';
          ctx.stroke();
          ctx.fillStyle = item.checked ? '#A7F3D0' : '#FDE68A';
          ctx.fillText(statusLabel, cardX + cardW - 36 - sw - 3, cursorY + 47);

          cursorY += rowH + 14;
        }

        // Honest footer note
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 14px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          lang === 'hi'
            ? 'RR Digital Seva • RR Tech Labs — व्यक्तिगत अनुस्मारक सूची (सरकारी सत्यापन नहीं)।'
            : 'RR Digital Seva • RR Tech Labs — Personal reminder list only (Not a govt verification).',
          cardX + 36,
          cardY + cardH - 34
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
      // Fall through to HTML download
    }
  }

  // Fallback: always-downloadable AMOLED HTML slip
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
