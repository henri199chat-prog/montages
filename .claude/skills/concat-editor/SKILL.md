---
name: concat-editor
description: Use when a video needs a real multi-track timeline editor instead of Remotion code - quick cuts, trims, joining clips, transitions, colour filters, effect layers, titles, captions, masks, speed changes, stabilising - or when the user says Concat. Drives the free Concat editor headless through its MCP server.
---
# Concat editor (headless)

Concat (https://github.com/jub0t/concat, AGPL-3.0, beta) is a desktop/Android video editor, not a skill repo. Only this
wrapper is in the repo; the program (~340 MB) installs to `~/.concat-app`.

1. Each session: `scripts/install-concat`.
2. See tools: `scripts/concat-call --list`; one tool's arguments: `scripts/concat-call --list clip_add title_add`.
3. Run steps: a JSON list of `[tool, args]` on stdin of `scripts/concat-call`. It stops at the first error.
   Edits live in memory: end every call with `project_save`, start the next with `project_open`.
   Output is cut at 6000 characters per result; set `MAXC=9999999` for `effects_list`.

```sh
echo '[["project_open",{"path":"/tmp/w/t1"}],
["title_add",{"path":"/tmp/w/t1","start":0,"duration":4,"above":true,"offsetY":0.17,"style":{"content":"السلام عليكم","fontSize":0.04,"color":"#FFD21F"}}],
["effect_layer_add",{"path":"/tmp/w/t1","effectId":"concat.light-leak","name":"Light leak","start":0,"duration":1.5}],
["project_save",{"path":"/tmp/w/t1"}],
["export_start",{"path":"/tmp/w/t1","output":"/tmp/w/o.mp4"}],
["export_wait",{"job":"LAST","timeoutSeconds":300}]]' | scripts/concat-call
```
`"job":"LAST"` is filled in with the job from `export_start`. New vertical project: `project_create` with `location`
(existing folder), `name`, `video` `{"width":1080,"height":1920,"rateNum":30,"rateDen":1}`; then `media_import`,
`timeline_read` (track ids), `clip_add`.

Tested 2026-12-24 (v0.2.14): Arabic title with digits, effect layer, 1080x1920 export (4 s of video in about 12 s, CPU only).
Not tested here: auto captions, voice isolation, background removal, voice cloning; they need extra model downloads.

Use Remotion for designed motion graphics and animated Arabic type; use Concat for cutting and looks. Files may be
written only under the home folder and /tmp (`CONCAT_MCP_ROOTS` changes that).
Voice cloning: only the user's own voice, or a person who agreed.
