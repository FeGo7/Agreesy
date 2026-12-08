# Agreesy — Project Standards & Visual Guidelines

## 1. Collaboration & Repo Hygiene
- Always communicate in German with Felix (`wir / uns / bei dir`).
- Keep `.env*`, `*gsc*.json`, `scratch/`, and backup codes **untracked** — never commit credentials.
- Organize all channel & social media assets strictly by folder:
  - `branding/` → Channel logos, avatars, and banners (YouTube, Reddit, Pinterest Cover).
  - `social/pinterest/` → Pinterest Pins (`1000×1500`, `NN_topic_lang.jpg`).
  - `social/instagram/` → Instagram Feed posts (`1080×1350`, `NN_topic_lang.jpg`).
  - `social/reels/` → 9:16 Videos shared across Instagram Reels, TikTok & YouTube Shorts (`NN_topic_lang.mp4`).
  - `social/queue.json` → Daily schedule for `.github/workflows/social_autopost.yml`.
- All user-facing UI strings and deck cards must support all 5 languages (`de`, `en`, `es`, `fr`, `it`).

## 2. Gouache Card Illustrations (`options_gallery/gouache/`)
Every new card illustration **must** match the unified Agreesy Gouache style:
- **Art Style:** Warm, cozy editorial gouache & watercolor spot illustration with delicate hand-drawn charcoal-ink outlines.
- **Color Palette:** Warm cream (`#FAF6F0`), terracotta coral (`#E05A3A`), sage green, muted mustard/gold, and warm espresso charcoal.
- **Composition:** Single centered object or compact cluster, 1:1 square aspect ratio, generous margin, **pure flat solid `#FFFFFF` background**, **no text**, no labels, no borders, no heavy drop shadows.
- **Asset Pipeline:**
  1. Remove the pure white background cleanly via edge floodfill (soft 1px edge feathering).
  2. Crop to content, pad with ~10–12% transparent margin in a square canvas, and resize to **`180×180` px**.
  3. Save as transparent `.webp` (`quality=92`) in `options_gallery/gouache/<name>.webp`.
- **Integration Checklist:**
  - Map the card's emoji in `js/fluent_map.js` (`GOUACHE_EMOJI_MAP`) — avoid semantic mismatches (100% of cards in `js/decks.js` should map to a fitting Gouache asset).
  - Add `./options_gallery/gouache/<name>.webp` to `ASSETS` in `sw.js`.
  - Bump the version (`vXX`) in `index.html` and `sw.js`.

## 3. Social Media Assets (`social/`)
- **Structure:** Place Pins in `social/pinterest/`, 4:5 Feed images in `social/instagram/`, 9:16 Videos in `social/reels/`, and channel banners/logos in `branding/`.
- **Formats:** Pinterest `1000×1500`, Instagram Feed `1080×1350`, Reels/Shorts/TikTok `1080×1920` (H.264 + AAC).
- **Look & Typography:** `#FAF6F0` warm paper background, `Fraunces` (700/800) display serif + `Plus Jakarta Sans` UI copy, `#E05A3A` coral & `#2D6A4F` forest green accents, featuring our genuine transparent Gouache `.webp` illustrations.
- **Tone & Copy:** Avoid artificial exact numbers like "40 mins" or "20 seconds"; instead use relatable, emotional everyday phrasing like "for hours", "endless back-and-forth", "zero stress", and "no more arguments" (DE: "stundenlang", "ohne Stress", "kein Streit mehr").
- **Deeplinks:** Link to `https://agreesy.com/?deck=<deckId>&lang=<lang>` (which opens the Deck-Intro Pop-up with Solo / Duo / Group selection before starting the timer).

## 4. Build & Verification Before Push
1. Rebuild `js/bundle.min.js` and `#tw-inline` CSS via the workspace build script.
2. Verify 100% Gouache mapping coverage (`UNMAPPED=0`) and run a Playwright check confirming `ERRORS=0`, zero horizontal overflow, and zero UI overlaps.
3. Commit cleanly and push to `origin/main` (Cloudflare Pages auto-deploys `main`).
