import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const envText = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const getEnv = (name) => {
  const m = envText.match(new RegExp(`^${name}=(.+)$`, 'm'));
  return m ? m[1].trim() : null;
};

const pinHook = getEnv('MAKE_WEBHOOK_PINTEREST');
const igHook = getEnv('MAKE_WEBHOOK_INSTAGRAM');
if (!pinHook || !igHook) {
  console.error('Missing MAKE_WEBHOOK_PINTEREST or MAKE_WEBHOOK_INSTAGRAM in .env.local');
  process.exit(1);
}

const payload = {
  pinUrl: 'https://agreesy.com/social_posts/pin_08_wintermovies_en.jpg',
  igUrl: 'https://agreesy.com/social_posts/insta_08_wintermovies_en_4x5.jpg',
  pinTitle: 'Pick Tonight’s Christmas Movie in 30 Seconds | Free Couple Swipe Deck',
  pinDescription:
    'Home Alone vs. The Holiday vs. Die Hard? Stop scrolling streaming menus for 20 minutes. Swipe 8 cozy holiday classics solo, as a couple, or with your family — and match in seconds. Free in your browser, no sign-up needed.',
  hashtags: [
    '#christmasmovies',
    '#holidaymovienight',
    '#movienightideas',
    '#couplesmovienight',
    '#cozywinter',
    '#whattowatch',
    '#agreesy',
  ],
  link: 'https://agreesy.com/?deck=wintermovies&lang=en',
  caption:
    'Home Alone vs. The Holiday vs. Die Hard? ❄️🍿\n\nStop scrolling streaming menus for 20 minutes. Swipe 8 cozy Christmas movie classics on Agreesy — solo, with your partner, or with the whole family — and match on what you actually want to watch tonight.\n\nFree in your browser, no sign-up needed 👉 agreesy.com\n\n#christmasmovies #holidaymovienight #movienightideas #couplesmovienight #whattowatch #cozywinter #christmasprep #agreesy',
};

async function waitForLive(url) {
  for (let i = 0; i < 12; i++) {
    try {
      const r = await fetch(url, { method: 'HEAD' });
      if (r.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 4000));
  }
  return false;
}

const pinLive = await waitForLive(payload.pinUrl);
const igLive = await waitForLive(payload.igUrl);
if (!pinLive || !igLive) {
  console.error('Image URLs not live yet:', { pinLive, igLive });
  process.exit(1);
}

const pinRes = await fetch(pinHook, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageUrl: payload.pinUrl,
    pinTitle: payload.pinTitle,
    pinDescription: payload.pinDescription,
    hashtags: payload.hashtags,
    link: payload.link,
  }),
});
console.log('PINTEREST_WEBHOOK:', pinRes.status, await pinRes.text());

const igRes = await fetch(igHook, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    imageUrl: payload.igUrl,
    caption: payload.caption,
  }),
});
console.log('INSTAGRAM_WEBHOOK:', igRes.status, await igRes.text());
