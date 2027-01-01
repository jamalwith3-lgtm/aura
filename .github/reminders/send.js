/* Sends one reminder to the phone saved in the AURA_PUSH secret. The text is always neutral. */
const webpush = require('web-push');
const TARGET_UTC = { morning: 4, evening: 17 }; // 8:00 AM and 9:00 PM at UTC+4
const MSG = {
  morning: { title: 'Aura', body: 'Daily check', url: './#/checkin', tag: 'aura-am' },
  evening: { title: 'Aura', body: 'Evening review', url: './#/review', tag: 'aura-pm' }
};
const raw = (process.env.AURA_PUSH || '').trim();
if (!raw) { console.log('No AURA_PUSH secret yet, so there is nothing to send.'); process.exit(0); }
let cfg;
try { cfg = JSON.parse(Buffer.from(raw, 'base64').toString('utf8')); if (!cfg.pub || !cfg.priv || !cfg.sub || !cfg.sub.endpoint) throw new Error(); }
catch (e) { console.log('AURA_PUSH is not a valid setup code. Copy it again from the app.'); process.exit(1); }
const scheduled = process.env.TRIGGER === 'schedule';
const which = scheduled ? ((process.env.CRON || '').split(' ')[1] === '3' ? 'morning' : 'evening') : (process.env.WHICH === 'evening' ? 'evening' : 'morning');
const [owner = '', repo = ''] = (process.env.REPO || '').split('/');
const subject = owner && repo ? 'https://' + owner.toLowerCase() + '.github.io/' + repo + '/' : 'mailto:reminders@example.com';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const NOW = () => (process.env.NOW ? new Date(process.env.NOW) : new Date()); // NOW is only set by tests
(async () => {
  if (scheduled) {
    const now = NOW(), target = new Date(now); target.setUTCHours(TARGET_UTC[which], 0, 0, 0);
    const wait = target - now;
    if (wait < -3 * 3600e3) { console.log('Started too late today, skipping.'); return; }
    if (wait > 90 * 60e3) { console.log('Not due yet, skipping.'); return; }
    if (wait > 0) await sleep(wait);
  }
  webpush.setVapidDetails(subject, cfg.pub, cfg.priv);
  await webpush.sendNotification(cfg.sub, JSON.stringify(MSG[which]), { TTL: 3 * 3600, urgency: 'high' });
  console.log('Sent the ' + which + ' reminder.');
})().catch(e => {
  const code = e && e.statusCode;
  console.log('The push service refused it (status ' + (code || 'unknown') + ').' + (code === 404 || code === 410 ? ' Turn reminders on again in the app and update the secret.' : ''));
  process.exit(1);
});
