---
name: effectcraft
description: Use when a video needs After Effects-style VFX that Remotion does not have ready - sparks, particles, rain, snow, fire, shatter / breaking text, light rays, lightning, lens flare, glow, film burn, turbulent warp, keying - or when the user says EffectCraft, مؤثرات, شرر, مطر, تحطّم, أشعة, جزيئات. Runs EffectCraft headless (no window) through scripts/effectcraft and exports a transparent overlay for Remotion, or a treated clip.
---

# EffectCraft (headless VFX)

Free After Effects-like compositor, 308 effects, https://github.com/storytold/effectcraft (MIT OR Apache-2.0, commercial
use OK). **Role: make short VFX shots; Remotion stays the main montage engine.** It is alpha software (first commit
October 2026) and its authors do not recommend it for production client work yet: look at frames of every shot before
delivering, and keep a Remotion fallback for client jobs.

## Run
`scripts/effectcraft <args>` from anywhere. The first run in a session downloads the pinned build (~100 MB,
checksum verified) and converts `assets/fonts` to TTF, all in `~/.effectcraft`. Nothing goes into git.

```bash
E=/home/user/montages/scripts/effectcraft
W=$(mktemp -d)
$E run --commands .claude/skills/effectcraft/recipes/sparks.json --empty --save-as $W/s.ecproj --json
$E render-frame --comp Main --time 0.5 --max-side 640 --transparent --project $W/s.ecproj --out $W/f.png   # look at it
$E render --comp Main --channels rgba --out video/public/<video>/sparks.webm --project $W/s.ecproj          # overlay
$E render --comp Main --out $W/clip.mp4 --project $W/s.ecproj                                              # opaque MP4
```

Always preview 3 stills (start, peak, end) before the full render: a still takes under a second. Render several shots
in parallel (`&` + `wait`).

## Recipes (`recipes/*.json`, tested)
| File | What | Change |
|---|---|---|
| `sparks.json` | burst of sparks for a hit / impact | velocity, colours, `Main` duration |
| `shatter-title.json` | Arabic title breaks like glass at 0.7 s | text, key times |
| `rain.json` | transparent rain layer | `opacity`, `wind`, `drops` |
| `light-title.json` | title with light rays sweeping across | text, colour, `center` keys |

Copy a recipe to the scratchpad and edit it. Do not reuse one unchanged in every video: colours and timing must serve the idea.

## Effect on the user's own clip
```json
[{"command":"comp.new","params":{"name":"Main","width":1080,"height":1920,"frameRate":30,"duration":2}},
 {"command":"file.import","params":{"paths":["/abs/clip.mp4"]}},
 {"command":"layer.addItem","params":{"item":"clip.mp4","time":0}},
 {"command":"effect.apply","params":{"effect":"Film Burn"}}]
```
Audio is kept. Cut the few seconds that need the effect with ffmpeg first; do not pass whole videos through.

## Overlay in Remotion
```tsx
<OffthreadVideo transparent muted src={staticFile("<video>/sparks.webm")} style={{mixBlendMode: "screen"}} />
```
`transparent` is required, or the background is black. `mixBlendMode: "screen"` suits light (sparks, rays); leave it out
for text and shards.

## Find things
- Effects with all parameter ids: `$E exec effect.list --params '{"filter":"glow"}' --empty --json`
- Commands: `$E commands --empty --filter layer.new` (add `--schemas --json` for full parameters)
- A layer's paths and values: `$E props Main <layer> --flat --project X.ecproj`
- Easing: `keys.setEase` `{layer, path, time, side: in|out, speed: 0, influence: 85}`
- Blend: `layer.setBlendMode`; expressions (`wiggle`, `loopOut`): `prop.setExpression`

Useful names: Particle Emitter 3D, Particle Emitter 2D, Rainfall, Snowfall, Starfield, Shatter, Pixel Shatter,
Card Dance, Advanced Lightning, Lens Flare, Light Rays, Light Sweep, Beam, Fractal Noise, Turbulent Displace, Glow,
Film Burn, Cartoon, Echo, Drop Shadow, Screen Key. Fire: Particle Emitter 3D with `physics/animation` = 6.

## Gotchas (found by testing)
- **Arabic:** always pass `"direction":"rtl"`, or a line that mixes Arabic with Latin or numbers comes out in the wrong order.
- **Fonts:** EffectCraft cannot read woff2; the wrapper converts them. An unknown font name falls back silently, so
  check `text.fonts`. Weights go in `"style"` (`"font":"Cairo","style":"Black"`).
- **Shatter** starts in wireframe view: set `view` to `0`. **Rainfall:** set `compositeWithOriginal` to `false` for an overlay.
- Enum values are zero-based numbers. Point values are in comp pixels (`[540,960]` is the centre).
- Glow shifts pale colours to strong yellow; lower its `intensity` if the brand colour matters.
- Speed on 4 cores: H.264 about 20 fps, transparent WebM about 3-6 fps. Keep overlays to 1-3 s and loop or time them in Remotion.
- Religious videos: `religious-reel` rules win; no loud effects over Quran.
- Upgrading: change `VER` and `SHA` in `scripts/effectcraft` (hash from the release's `SHA256SUMS.txt`), then render the recipes again.
