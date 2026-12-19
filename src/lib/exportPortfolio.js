import { getLang } from './i18n.jsx';

// Builds one standalone HTML page of the portfolio (files embedded), so it can be sent or hosted anywhere.
// Very large videos are embedded as their preview image only, to keep the page openable.
const MAX_EMBED = 40 * 1024 * 1024;
const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dataUrl = (blob) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = bad; r.readAsDataURL(blob); });

export async function exportPortfolio(items, title = 'Portfolio') {
  const parts = [];
  for (const f of items) {
    const meta = [f.bpm ? Math.round(f.bpm) + ' BPM' : '', f.key ? f.key.name : '', ...(f.tags || []).map((x) => '#' + x)].filter(Boolean).join(' · ');
    const thumb = f.thumb ? await dataUrl(f.thumb) : '';
    let media = '';
    if (f.blob && f.blob.size <= MAX_EMBED) {
      const src = await dataUrl(f.blob);
      if (f.kind === 'image') media = `<img src="${src}" alt="${esc(f.name)}" loading="lazy">`;
      else if (f.kind === 'video') media = `<video src="${src}" controls playsinline preload="metadata"${thumb ? ` poster="${thumb}"` : ''}></video>`;
      else media = `${thumb ? `<img src="${thumb}" alt="">` : ''}<audio src="${src}" controls preload="none"></audio>`;
    } else if (thumb) media = `<img src="${thumb}" alt="${esc(f.name)}">`;
    parts.push(`<figure class="${f.kind}${f.pin ? ' pin' : ''}">${media}<figcaption><b>${esc(f.name)}</b>${meta ? `<span>${esc(meta)}</span>` : ''}</figcaption></figure>`);
  }
  const html = `<!DOCTYPE html><html lang="${getLang()}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#0b0b0c;color:#f4f4f5;font:16px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}
header{padding:89px 34px 34px;max-width:1440px;margin:0 auto}h1{margin:0;font-size:clamp(40px,6vw,89px);letter-spacing:-.045em;line-height:.95}
header p{color:#8b8b95;margin:13px 0 0}
main{columns:4 280px;column-gap:21px;padding:0 34px 89px;max-width:1440px;margin:0 auto}
figure{break-inside:avoid;margin:0 0 21px;border-radius:13px;overflow:hidden;background:#141417;border:1px solid rgba(255,255,255,.08)}
figure img,figure video{display:block;width:100%;height:auto}figure audio{display:block;width:100%;padding:8px}
figcaption{padding:13px;display:flex;flex-direction:column;gap:3px}figcaption span{color:#8b8b95;font-size:13px}
.pin{border-color:rgba(196,181,253,.5)}
</style></head><body><header><h1>${esc(title)}</h1><p>${items.length} ${items.length === 1 ? 'piece' : 'pieces'}</p></header><main>${parts.join('')}</main></body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = 'portfolio.html';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
