import fs from 'node:fs';
import path from 'node:path';

export async function uploadToYouTube({ videoPath, title, description, tags = [] }, creds) {
  const { clientId, clientSecret, refreshToken } = creds;
  if (!clientId || !clientSecret || !refreshToken) {
    console.log('YOUTUBE_SKIP: Missing OAuth credentials.');
    return null;
  }

  const absPath = path.isAbsolute(videoPath) ? videoPath : path.join(process.cwd(), videoPath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`YouTube video file not found: ${absPath}`);
  }
  const videoBuf = fs.readFileSync(absPath);

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  const tokenJson = await tokenRes.json();
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(`YouTube OAuth token refresh failed (${tokenRes.status}): ${JSON.stringify(tokenJson)}`);
  }

  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(videoBuf.length),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify({
        snippet: {
          title: title.slice(0, 100),
          description,
          tags,
          categoryId: '22',
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: false,
        },
      }),
    }
  );
  if (!initRes.ok) {
    throw new Error(`YouTube upload init failed (${initRes.status}): ${await initRes.text()}`);
  }
  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) {
    throw new Error('YouTube upload init succeeded but no Location header returned.');
  }

  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(videoBuf.length),
    },
    body: videoBuf,
  });
  const putJson = await putRes.json();
  if (!putRes.ok || !putJson.id) {
    throw new Error(`YouTube video upload failed (${putRes.status}): ${JSON.stringify(putJson)}`);
  }

  console.log(`YOUTUBE_UPLOAD_OK: https://youtube.com/shorts/${putJson.id}`);
  return putJson.id;
}
