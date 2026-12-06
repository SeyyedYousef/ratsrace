// Cloudflare Pages Function: seamlessly proxies /api/* from free *.pages.dev CDN to your Ubuntu VPS backend.
// Set BACKEND_URL in Cloudflare Pages -> Settings -> Environment Variables (e.g. https://ratsrace.1-2-3-4.sslip.io)

interface Env {
  BACKEND_URL?: string;
}

export const onRequest = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const backendOrigin = (context.env.BACKEND_URL || '').trim().replace(/\/+$/, '');
  if (!backendOrigin) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: 'Set BACKEND_URL in Cloudflare Pages Environment Variables (e.g. https://ratsrace.<IP>.sslip.io)',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const incomingUrl = new URL(context.request.url);
  const targetUrl = `${backendOrigin}${incomingUrl.pathname}${incomingUrl.search}`;

  const proxyReq = new Request(targetUrl, {
    method: context.request.method,
    headers: context.request.headers,
    body:
      context.request.method === 'GET' || context.request.method === 'HEAD'
        ? undefined
        : context.request.body,
    redirect: 'manual',
  });

  return fetch(proxyReq);
};
