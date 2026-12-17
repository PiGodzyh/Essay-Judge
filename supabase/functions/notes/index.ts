const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

function apiHeaders() {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (req.method === 'GET') {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/notes?select=id,content,created_at&order=created_at.desc&limit=20`,
        { headers: apiHeaders() },
      );
      return json(await res.json(), res.status);
    }

    if (req.method === 'POST') {
      const body = await req.json().catch(() => null);
      const content = typeof body?.content === 'string' ? body.content.trim() : '';

      if (!content || content.length > 500) {
        return json({ error: 'content 需要 1-500 个字符' }, 400);
      }

      const res = await fetch(`${supabaseUrl}/rest/v1/notes`, {
        method: 'POST',
        headers: { ...apiHeaders(), Prefer: 'return=representation' },
        body: JSON.stringify({ content }),
      });
      return json(await res.json(), res.status);
    }

    return json({ error: 'Method Not Allowed' }, 405);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});
