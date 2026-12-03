// Daily Vercel cron: rebuilds the site so the Instagram feed shows the latest posts

// Longest wait for the deploy hook call
const TIMEOUT = 15000;

export default async function handler(req, res) {
  // Only Vercel's cron, which sends the CRON_SECRET, may run this
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false });

  // Without a deploy hook there is nothing to do
  const hook = process.env.INSTAGRAM_DEPLOY_HOOK;
  if (!hook) return res.status(200).json({ rebuilt: false });

  // A new production build fetches the latest posts
  try {
    const r = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(TIMEOUT) });
    if (!r.ok) {
      console.error('[instagram] deploy hook failed:', r.status);
      return res.status(500).json({ rebuilt: false, error: `hook ${r.status}` });
    }
    return res.status(200).json({ rebuilt: true });
  } catch (e) {
    // The hook address is secret, so only the error name is logged
    console.error('[instagram] deploy hook request failed:', e.name);
    return res.status(500).json({ rebuilt: false, error: 'hook request failed' });
  }
}
