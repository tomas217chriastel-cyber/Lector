// Cloudflare Worker: the Claude mentor for the GitHub version of Učebňa AE.
// The browser never sees the API key; it lives in the Worker as the secret ANTHROPIC_API_KEY.
//
// POST /sample  { input: string | [{role, content}], images?: [{media_type, data}], json?: boolean }
// Answers with a text stream (plain UTF-8 chunks of the reply).
import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-opus-5-5';
const MAX_IMAGES = 8;
const MAX_BODY = 8 * 1024 * 1024; // 8 MB is plenty for 8 JPEG frames
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

function cors(env, origin) {
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin);
  return {
    ok,
    headers: {
      'Access-Control-Allow-Origin': ok ? origin : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    }
  };
}

const err = (status, code, message, headers) =>
  new Response(JSON.stringify({ code, message }), { status, headers: { ...headers, 'Content-Type': 'application/json' } });

function toMessages(input, images) {
  const msgs = typeof input === 'string' ? [{ role: 'user', content: input }] : input;
  if (!Array.isArray(msgs) || !msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  const clean = msgs.slice(-20).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 20000) }));
  if (images.length) {
    const last = clean[clean.length - 1];
    last.content = [
      ...images.map((im) => ({ type: 'image', source: { type: 'base64', media_type: im.media_type, data: im.data } })),
      { type: 'text', text: last.content }
    ];
  }
  return clean;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const c = cors(env, origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: c.ok ? 204 : 403, headers: c.headers });
    const url = new URL(request.url);
    if (url.pathname !== '/sample' || request.method !== 'POST') return err(404, 'not_found', 'Not found', c.headers);
    if (!c.ok) return err(403, 'not_granted', 'Origin not allowed', c.headers);
    if (Number(request.headers.get('Content-Length') || 0) > MAX_BODY) return err(413, 'too_large', 'Request too large', c.headers);

    let body;
    try { body = await request.json(); } catch { return err(400, 'bad_request', 'Invalid JSON', c.headers); }
    const images = (Array.isArray(body.images) ? body.images : []).slice(0, MAX_IMAGES)
      .filter((im) => im && IMAGE_TYPES.has(im.media_type) && typeof im.data === 'string');
    const messages = toMessages(body.input, images);
    if (!messages) return err(400, 'bad_request', 'The last message must come from the user', c.headers);

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const system = body.json
      ? 'Answer with one JSON value only, no Markdown and no text around it.'
      : undefined;

    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const enc = new TextEncoder();
    (async () => {
      try {
        const stream = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 16000,
          output_config: { effort: 'medium' },
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          ...(system ? { system } : {}),
          messages
        });
        for await (const ev of stream) {
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') await writer.write(enc.encode(ev.delta.text));
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === 'refusal') await writer.write(enc.encode('\n\n[Claude na toto neodpovie.]'));
      } catch (e) {
        const code = e instanceof Anthropic.RateLimitError ? 'rate_limited' : 'error';
        await writer.write(enc.encode('\n\u0000' + JSON.stringify({ code, message: e.message || 'error' })));
      } finally {
        await writer.close();
      }
    })();
    return new Response(readable, { headers: { ...c.headers, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
};
