---
name: montage-kit-index
description: Entry point of «مونتاجي» (Ayman's montage kit). Use when he says مونتاجي or asks for any مونتاج / ريل / إعلان / أنمي / كابشن / فيديو. Start here for ANY new montage / reel / ad / AMV / religious video in Remotion in this repo. Routes to the pro-editing skills (style, beat sync, audio analysis, transitions, kinetic text, Arabic text, captions, mixing, religious HUD, AMV) and to the offline asset library in assets/ (SFX, Arabic fonts, overlays). Use before planning a video, and whenever you are about to say you cannot hear audio, cannot download a sound/font, or need a transition/SFX.
---

# Montage kit (offline) — index

This repo is used from a phone through Claude Code in an **offline** cloud session:
no `npm install`, no Google Fonts download, no sound downloads. Everything you need is already here.
(Exception: `scripts/effectcraft` downloads its program from GitHub on first use.)

## Golden rules
1. Reply to the user in Arabic (short, simple steps). He is a beginner on a phone.
2. **Never say "I can't hear the audio".** Run `scripts/analyze-audio <file> --fps 30` and read the JSON
   (speech segments, loudness, onsets, beats, peaks). See skill `audio-analysis`.
3. Never fetch fonts/sounds from the internet. Use `assets/` (copy what you need into `video/public/`).
   See skill `offline-assets`.
4. Only packages already in `video/package.json` exist (`remotion`, `@remotion/cli`, `@remotion/fonts`).
   `@remotion/transitions`, `@remotion/media`, `@remotion/media-utils`, `@remotion/google-fonts` are NOT installed:
   hand-roll transitions (skill `remotion-transitions-pro`) and use `Audio` from `"remotion"`.
5. After each version: render to `videos/<name>-v<N>.mp4`, commit, push (see root `CLAUDE.md`).

## Which skill to load
| Job | Skills |
|---|---|
| Any video: hook, story, pacing, when to cut | `pro-editing-style` |
| Know what is in an audio/voice/music file, timing | `audio-analysis` |
| Cut on music beats / VO words, place SFX on frames | `audio-beat-sync` |
| VO + music + SFX levels, ducking, fades, loudness | `audio-mixing-remotion` |
| Animated titles, word pops, counters | `kinetic-typography-remotion` |
| Whip pan, zoom-through, match cut, mask wipe, glitch, light leak, flash | `remotion-transitions-pro` |
| ANY Arabic text on screen (RTL, tashkeel, fonts, numerals) | `arabic-text-remotion` |
| Word-by-word captions for talking-head / VO reels | `talking-head-captions` |
| Ayman's Quran / hadith / Islamic reel (his confirmed style, read first) | `religious-reel` + `religious/README.md` |
| Quran / hadith / Islamic reflection reel, generic style only if religious-reel does not cover it | `religious-hud-reel` |
| Anime AMV / edit to a song | `anime-amv-edit` |
| Where the fonts/SFX/overlays are and how to load them | `offline-assets` |
| Make a sound effect in code (calm set in `assets/sfx/earshot_calm/`), measure/listen to audio | `earshot` (then `real-sound` for a full licensed soundtrack) |
| Put every SFX on its exact frame and mix a new MP4 + SFX track | `real-sfx` |
| A real recorded sound that is not in `assets/sfx/` (free, licence-checked) | `openverse-sfx` |
| VFX shot Remotion lacks: sparks, particles, rain, shatter, light rays, lightning, film burn (transparent overlay) | `effectcraft` |
| Remotion API basics | `remotion-best-practices` (official) |

## «مونتاجي»: pick the kit by the type of work
Name the chosen skills to the user in one short Arabic line, then load only those (3-6), never the whole list.

| He asks for | Load first | Add when needed |
|---|---|---|
| أنمي / AMV | `anime-amv-edit`, `audio-analysis`, `audio-beat-sync` | `remotion-transitions-pro`, `youtube-clips` (find official clips), `real-sfx`, `effectcraft` (sparks, rain, shatter) |
| ريل بصوته أو بوجهه | `pro-editing-style`, `talking-head-captions`, `arabic-text-remotion` | `video-ad-editor` (cut silences), `my-voice` (missing line in his voice), `audio-mixing-remotion` |
| ريل ديني | `religious-reel` | `arabic-text-remotion`, `audio-analysis` |
| إعلان أو عمل لعميل | `launch-motion-style`, `kinetic-typography-remotion`, `remotion-transitions-pro` | `hyperframes-registry` (ready blocks), `real-sound`; NOT `onetake` (noncommercial licence) |
| موشن قرافيك تجريبي، غير تجاري | `onetake`, `launch-motion-style` | `earshot` |
| أنمي أصلي متحرك بـ Kling 4.5 (كتابة البرومبت) | `kling-animation-prompts` | `real-sfx`, `audio-mixing-remotion` |
| صورة ثابتة تتحرك | `image-to-video` | `offline-assets` (overlays) |
| شخصية كرتون بالفرشاة | `clawd-animation` | `earshot` |
| فكرة، هوك أو سكربت | `sam-content-os` or `ig-reel` | `ig-viral`, `ig-plan` |
| كابشن المنشور | `arabic-caption-writer` | `ig-caption`, `ig-human` |
| حساب Instagram | `ig-profile`, `ig-audit` | `ig-carousel`, `ig-story`, `ig-comment`, `ig-reply`, `ig-dm`, `ig-repurpose` |
| عرض شرائح مباشر أو تصميم من Figma | `slideshow` / `figma` | `media-use` |
| مراجعة الحركة قبل التسليم | `review-animations` | `earshot` (check the sound) |

Engines: Remotion is the default (`remotion-best-practices` routes to the other `remotion-*` skills). Use HyperFrames
(`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `remotion-to-hyperframes`) only when he asks
for it or a ready block saves real work. `openmontage/` is a last resort (read `openmontage/AGENT_GUIDE.md`).
Helpers: `graphify` (find things in the repo), `freellmapi` (extra free text models), `video-editing-toolkit` (reference
list of tools). `free-image-gen` needs Claude in Chrome on a computer; he works from a phone, so say so instead of trying.

## Open-source sources already in this kit
| Source | Skills | Licence note |
|---|---|---|
| github.com/remotion-dev/skills | `remotion-*` (official) | check Remotion's company licence before large paid work |
| github.com/heygen-com/hyperframes | `hyperframes*`, `media-use`, `slideshow`, `figma`, `remotion-to-hyperframes` | see upstream |
| github.com/feitangyuan/onetake | `onetake` | PolyForm Noncommercial: never for clients |
| github.com/Leonxlnx/earshot | `earshot`, `real-sound` | MIT |
| github.com/Clipwing/skills | `real-sfx` | scripts MIT, uisfx sounds CC0 |
| github.com/Jakeschincariol/instagram-agent-skill | `ig-*` | MIT |
| github.com/saoudphotos/sam-content-os | `sam-content-os` | no licence file: personal use only |
| github.com/tashfeenahmed/freellmapi | `freellmapi` | MIT |
| github.com/storytold/effectcraft | `effectcraft` (binary downloaded by `scripts/effectcraft`) | MIT OR Apache-2.0; alpha, check every shot |
| github.com/calesthio/OpenMontage | `openmontage/` | AGPLv3 |

## Adding a new open-source tool (he sends a GitHub link)
1. Read it first: what it does, licence, risky code, whether it runs in the cloud without a GPU.
2. Compare with the tables above. If it duplicates a skill, say so and do not add it.
3. Give a short opinion in Arabic and wait for his OK.
4. Save it in `.claude/skills/<name>/`, add a row to both tables here, run one small test, then merge to `main`.
   A skill left on a side branch is invisible to new sessions.

## Default specs
- Reels/Shorts/TikTok: 1080x1920, 30 fps, H.264. Safe zone: keep text inside x 90–990, y 250–1500
  (bottom ~420 px and right ~120 px are covered by platform buttons).
- Master loudness about −14 LUFS, true peak ≤ −1 dBTP (check with `scripts/analyze-audio` on the render).
- Seconds → frames: `Math.round(sec * fps)`.

## Quick self-check before every render
- Hook visible in frame 0–15? Every SFX on its event (±1 frame)? Arabic text shaped correctly (no broken letters,
  no letter-spacing)? Nothing under the platform UI? Music not fighting the voice? No black frames?
- Render a few stills to look at: `npx remotion still <Comp> out.png --frame=120` (from `video/`).
