// Daily Vercel cron: renews the Instagram token once a week and rebuilds the site so the feed shows the latest posts

// Longest wait for each outside call
const TIMEOUT = 15000;
// Instagram endpoint that turns a long-lived token into a fresh 60-day one
const REFRESH = 'https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=';

// Stores the new token in the project's environment so the next build uses it
async function saveToken(token) {
  const { VERCEL_API_TOKEN, VERCEL_PROJECT, VERCEL_TEAM } = process.env;
  if (!VERCEL_API_TOKEN || !VERCEL_PROJECT) throw new Error('VERCEL_API_TOKEN or VERCEL_PROJECT missing');
  // Optional team scope for team-owned projects
  const team = VERCEL_TEAM ? `&teamId=${encodeURIComponent(VERCEL_TEAM)}` : '';
  const r = await fetch(`https://api.vercel.com/v10/projects/${encodeURIComponent(VERCEL_PROJECT)}/env?upsert=true${team}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${VERCEL_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: 'INSTAGRAM_TOKEN', value: token, type: 'encrypted', target: ['production', 'preview'] }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!r.ok) throw new Error(`env update ${r.status}`);
  // A 201 can still carry per-variable failures
  const j = await r.json().catch(() => ({}));
  if (!j.created || (Array.isArray(j.failed) && j.failed.length)) throw new Error('env update reported a failure');
}

export default async function handler(req, res) {
  // Only Vercel's cron, which sends the CRON_SECRET, may run this
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false });

  const out = { refreshed: false, rebuilt: false };
  const token = process.env.INSTAGRAM_TOKEN;

  // Mondays only: a token must be at least a day old to refresh, and weekly keeps it far from the 60-day limit
  if (token && new Date().getUTCDay() === 1) {
    try {
      const r = await fetch(REFRESH + encodeURIComponent(token), { signal: AbortSignal.timeout(TIMEOUT) });
      const j = await r.json();
      if (!r.ok || !j.access_token) throw new Error(`refresh ${r.status}`);
      await saveToken(j.access_token);
      out.refreshed = true;
    } catch (e) {
      // The current token keeps working until it expires; the error shows in the function log
      console.error('[instagram] token refresh failed:', e.message);
      out.error = e.message;
    }
  }

  // A new production build fetches the latest posts; skipped when the token refresh just failed
  const hook = process.env.INSTAGRAM_DEPLOY_HOOK;
  if (hook && !out.error) {
    try {
      const r = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(TIMEOUT) });
      out.rebuilt = r.ok;
      if (!r.ok) { console.error('[instagram] deploy hook failed:', r.status); out.error = `hook ${r.status}`; }
    } catch (e) {
      // The hook address is secret, so only the error name is logged
      console.error('[instagram] deploy hook request failed:', e.name);
      out.error = 'hook request failed';
    }
  }
  // A failure returns 500 so it shows in the cron log
  return res.status(out.error ? 500 : 200).json(out);
}
