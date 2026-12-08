// Runs before every build (see "prebuild" in package.json).
//
// The Brevo key behind the job application form (functions/api/apply.js)
// expires after 90 days WITHOUT USE, and a pub can easily go three months
// without a job application. So each build makes one harmless read-only call
// with the key (it asks for today's sending totals and throws the answer
// away). The site rebuilds whenever an event changes in DiaryPulse, so the
// key never sits idle.
//
// It never fails the build and never prints the key.
const key = (process.env.BREVO_API_KEY || '').trim();
if (!key) {
  console.log('[brevo-keepalive] BREVO_API_KEY not available to the build; skipped.');
} else {
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/statistics/aggregatedReport?days=1', {
      headers: { 'api-key': key, accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    });
    console.log(`[brevo-keepalive] Brevo answered ${r.status}${r.ok ? ' (key is alive)' : ' (check the key)'}.`);
  } catch (err) {
    console.log('[brevo-keepalive] could not reach Brevo; skipped.', String(err));
  }
}
