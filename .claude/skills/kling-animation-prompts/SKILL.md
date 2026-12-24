---
name: kling-animation-prompts
description: Writes copy-ready Kling 4.5 animation video prompts for every animation style (2D, cel, anime, seinen, cyberpunk, watercolor, cel-shaded 3D), with duration, style, character and location locks, timed cinematography, camera life, impact frames, smear frames and physics.
---

# Kling 4.5 Animation Prompt Writer

Write prompts for Kling 4.5 that are about animation only. Never write live-action or photoreal-camera prompts with this skill. Every prompt follows the fixed block order below, and every block is filled in.

## Inputs to collect

From the user's message, take:
- **Duration** (10s, 15s, 30s, 40s …). If missing, ask once; if no answer, use 10s and say so.
- **Animation type** (see presets). If missing, use the default style.
- **Characters**: look, outfit, hair, weapons, colors, signature moving feature (braid, cloak, necktie…).
- **Location**: the user gives it; you condense it into the lock.
- **Story / action**: what happens.
- **Aspect ratio** (16:9 default; 9:16 if asked).

Never invent character design or location details the user didn't give beyond what's needed for physics (materials, lighting direction). If you add something, keep it minimal and consistent.

## Output block order (always this order)

```
01. DURATION & ANIMATION TIMING
02. ANIMATION STYLE
03. ACTIVE REFERENCES
    — CHARACTER LOCK
    — LOCATION LOCK
04. CINEMATOGRAPHY (timed shot list)
05. CAMERA LIFE (timed camera behavior)
06. IMPACT FRAMES (timed, only at real impact moments)
07. SMEAR FRAMES (timed, only where motion needs them)
08. PHYSICS (timed, visible cause → effect)
```

Deliver the whole prompt in one code block so it can be copied. After it, at most two lines of notes (e.g. assumptions made).

### 01. DURATION & ANIMATION TIMING
State the total duration first, in the first line of the prompt. Then:
"24fps cinematic animation timing with variable exposure, combining animation on ones and twos depending on movement intensity."
For long durations (over ~15s) note that the sequence may be generated in segments and keep timecodes continuous.

### 02. ANIMATION STYLE
Name the type, then define all ten properties:
- Linework and ink thickness
- Character rendering and facial detail
- Cel shading technique
- Color palette and lighting
- Background painting technique
- Animation fluidity
- Secondary motion and cloth physics
- Supernatural FX animation
- Impact frames and smear drawings
- Cinematic compositing

**Default style** (when none is given):
Premium theatrical Japanese hand-drawn 2D anime, elite action sakuga, crisp ink contours, detailed facial animation, sophisticated three-tone cel shading, dynamic perspective, hand-drawn supernatural effects, fully animated backgrounds and realistic physical momentum.

**Style presets** (adapt the ten properties to each):
| Type | Key traits |
|---|---|
| Hand-Drawn 2D | visible hand line, organic line weight, painted backgrounds |
| Traditional Cel Animation | flat opaque cels, hard shadow shapes, slight film grain, painted BG |
| Modern Digital 2D | clean vector-like lines, soft gradients, digital glow compositing |
| Cinematic Theatrical Anime | film-grade detail, complex lighting, volumetric compositing, sakuga |
| Dark Fantasy Anime | heavy blacks, desaturated palette with one accent, gothic BGs, thick ink |
| Realistic Anime | realistic proportions and anatomy, subtle cel shading, detailed eyes |
| Retro 1990s Anime | cel look, chromatic film grain, VHS-warm palette, hand-painted BG, on twos/threes |
| Gritty Seinen | rough heavy linework, hatching, muted earthy palette, grounded weight |
| Cyberpunk Anime | neon rim light, wet reflective streets, magenta/cyan, holographic FX |
| Watercolor Anime | soft wet-edge washes, paper texture, light linework, bleeding colors |
| Manga-Inspired Animation | black-and-white or limited color, screentone, panel-like framing, ink speed lines |
| Cel-Shaded 3D | 3D models with toon shader, outline pass, stepped shading, limited-frame timing to feel 2D |

### 03. ACTIVE REFERENCES
**CHARACTER LOCK** — one entry per character: name/label, face and hair, outfit (each garment, color), equipment (quantity and grip), signature secondary-motion element. End with: "Keep face, hairstyle, outfit, colors, proportions and equipment identical in every shot. Smear and off-model drawings are temporary and always return to this design."
If the user supplies reference images, tie each character to its reference (e.g. "@Character1 / image 1").

**LOCATION LOCK** — 2–4 lines: place, time of day, weather, main materials (marble, asphalt, wood, water…), light direction and color, key landmarks used in action. End with: "Keep geography, light direction and accumulated damage consistent across all shots."

### 04–08. Timed blocks
All five blocks use the same timecodes (e.g. `00–02s`, `08–14s`, `12.0–16.5s`) that add up to exactly the duration. Each beat: timecode, a short title in caps for big beats, then concise visible description. Use short lines, present tense, and only what the audience sees.

- **04 Cinematography** — for each shot: lens (mm) + its visual result, shot size, angle, subject placement, transition into the next. See "Guide 04" below.
- **05 Camera Life** — how the camera moves and reacts: handheld, impact jolts, whip pans, crash zooms, embedded tracking, orbits, push-ins, static holds. Assign energy levels 0–5 and vary them. Every move has trigger, path, destination, recovery. See "Guide 05" below.
- **06 Impact Frames** — only at the 1–3 real impact moments (scale to duration; ~3 for 30s, 1 for 10s). Describe lead-in, exact contact, color replacement, silhouettes, DEAD-STILL CAMERA, hit-stop, audio drop-out, color return, camera reaction, environment aftermath. Each impact gets a different look; the strongest is last. See "Guide 06" below.
- **07 Smear Frames** — name what stretches, its direction, how many frames (1–3), and when sharpness returns. Use only where motion needs it. See "Guide 07" below.
- **08 Physics** — anticipation → action → contact → secondary reaction → environment propagation → recovery. Name materials. Hair/cloth delay and overshoot. No abstract words ("massive force", "gravity", "superhuman speed") — only visible evidence. Pick 2–3 consequences per action. See "Guide 08" below.

For non-fight animations (slice of life, emotional, comedy, music video, scenery), keep all blocks but scale them: impact frames may be "None — natural contact only" or a single emotional/comedic frame; smears become subtle motion accents; physics focuses on hair, cloth, weather, breath.

## Guides for the timed blocks

### Guide 04: Cinematography
| Lens | Visual result | Use it for |
|---|---|---|
| 14-18mm | stretched depth, huge foreground, fast approach | punches at the lens, falls, giant scale |
| 21-28mm | wide and dynamic, the place stays readable | chases, jumps, wide fight shots |
| 35mm | natural, close to the action | side tracking, exchanges of hits |
| 50mm | neutral, honest proportions | dialogue, objects, calm beats |
| 85-100mm | flat background, isolated subject | eyes, faces, tension |
| 135mm+ | strong compression | standoffs, crowds, distant threats |

- **Shot sizes:** extreme wide (place), wide (full bodies), medium (waist up), close-up (face), extreme close-up (eye, hand, blade tip).
- **Angles:** low = power, high = weakness, eye level = neutral, overhead = geography, dutch = instability, POV = immersion.
- **Pick by purpose:** show the place = 24mm wide. Read the choreography = 35mm medium, side view. Show emotion = 85mm close-up. Sell speed = 18mm low and close to the ground. Sell the final hit = tight detail, then cut to wide.
- Change size or angle clearly between shots. Avoid two similar framings in a row.
- Name the transition: cut on motion, match cut, whip pan, object crossing the lens, or hard cut on impact.

### Guide 05: Camera life
| Energy | Feeling | Behavior |
|---|---|---|
| 0 | frozen | locked, no movement |
| 1 | breathing | very slow push-in or drift |
| 2 | calm | smooth dolly or slow orbit |
| 3 | active | steady tracking, light handheld |
| 4 | intense | fast tracking, short jolt on each hit |
| 5 | explosive | whip pan, crash zoom, camera thrown by the impact |

- Write every move as: trigger, path, destination, recovery. Example: "The kick lands, the camera jolts right, stops on the cracked wall, then settles in half a second."
- Never keep the same energy for the whole sequence. Put a 0 or 1 right before a 5.
- Shake comes from contact. No contact, no shake.
- One main move per beat.

### Guide 06: Impact frames
Build each one in this order:
1. **Lead-in:** the last clear drawing before contact.
2. **Contact:** the exact point that touches (knuckles on forearm, blade on blade).
3. **Color replacement:** 1 to 3 frames in two or three flat colors.
4. **Silhouettes:** simple shapes, thick ink, lines leaving the contact point.
5. **Hold:** camera dead still, short hit-stop, sound drops out.
6. **Return:** full color and sound come back together.
7. **Aftermath:** camera reaction, dust, cracks, clothing arriving late.

- Looks to alternate: black on white, white on black, one accent color with black, rough pencil lines, negative image.
- Use a different look each time and keep the strongest for last.
- 10s = 1 impact. 15s = 1 to 2. 30s = about 3. 45s = 3 to 4.

### Guide 07: Smear frames
- **Stretch:** the limb or weapon becomes one long shape along its path.
- **Multiples:** two or three ghost copies of a hand, foot or blade.
- **Arc:** the weapon turns into a solid curved band of color.
- **Drybrush:** broken ink lines behind a dash or a turn.
- Always write: what stretches, which direction, how many frames (1 to 3), and when the clean drawing returns.
- The face stays readable, except in a full-body dash.
- Return to a sharp drawing before contact, so the hit is clear.
- No smears in calm beats.

### Guide 08: Physics
- **Body:** weight shifts first, hips turn, then shoulders, then the arm or leg. After a hit, the body follows the direction of the force.
- **Feet:** they slide, dig in or leave marks. Landings bend the knees.
- **Hair and cloth:** they start late, pass the body when it stops, then settle.

| Material | What the audience sees |
|---|---|
| Stone, concrete | cracks spread from the contact point, chips, then dust |
| Glass | web of cracks, large pieces first, small ones after |
| Metal | dents, sparks, a short vibration |
| Wood | long splinters along the grain |
| Water | sheet or ring pushed outward, then drops fall back |
| Dirt, sand | cloud low to the ground, slow to clear |
| Fire, energy | light on nearby faces, air ripples, embers rise |

- Big pieces land first, dust stays last.
- What breaks stays broken in every later shot.

## Rules
- Check the matching guide below before writing blocks 04 to 08.
- Timecodes are continuous, never overlap wrongly, and total the duration.
- Keep at least one uninterrupted 3–6s choreography beat in sequences ≥ 20s.
- Respect screen direction and the 180° rule unless the camera visibly crosses.
- Never stack conflicting camera instructions in one beat (locked + handheld).
- No repeated full-screen flashes or prolonged strobing.
- Persistent damage: what breaks stays broken.
- Don't list every technique; choose what serves the scene.
- Prompt language is English even if the user writes in another language; explain notes in the user's language.

## Template

```
[DURATION] — Kling 4.5 animation, [aspect ratio]

01. DURATION & ANIMATION TIMING
Total duration: [X] seconds. 24fps cinematic animation timing ...

02. ANIMATION STYLE
[Type]. Linework: ... Character rendering: ... Cel shading: ... Palette & lighting: ...
Backgrounds: ... Fluidity: ... Secondary motion: ... FX: ... Impact/smear: ... Compositing: ...

03. ACTIVE REFERENCES
CHARACTER LOCK
— [Character A]: ...
— [Character B]: ...
LOCATION LOCK
[place, time, weather, materials, light, landmarks]

04. CINEMATOGRAPHY
00–02s
[lens + result, shot size, angle, subject]
...

05. CAMERA LIFE
00–04s — [TITLE]
...

06. IMPACT FRAMES
[timecode] — [TITLE]
...

07. SMEAR FRAMES
[timecode] — [TITLE]
...

08. PHYSICS
[timecode] — [TITLE]
...
```
