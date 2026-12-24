# studio-composite
Puts the creator's real footage (face never regenerated) into the anime studio set. Free. Result: `videos/studio-ayman-v2.mp4`.
Work folder: `comp/` (these files), `dl/rvm.onnx` (RobustVideoMatting v1.0.0 `rvm_resnet50_fp32.onnx`, GitHub release),
`dl/seg.tflite` and `dl/face.task` (MediaPipe selfie_multiclass_256x256 and face_landmarker, storage.googleapis.com/mediapipe-models).
`pip install onnxruntime opencv-python-headless mediapipe`; `apt-get install libegl1 libgles2`.
1. Trim to `full.mp4`, 720x1280, 30 fps. 2. `matte.py full.mp4 comp/afull.mkv`. 3. `face.py` (writes `comp/oval.npy`).
4. `comp2.py full.mp4 comp/afull.mkv out.mp4 START END` (extra last argument = stills only; stills use frames 60, 255, 430).
   Run 4 frame ranges in parallel, join, mux cleaned audio at -14 LUFS. Drop the first ~10 frames (matte warm-up).
Lessons from v1: recolour clothes with the semantic mask only (a colour/height mask blackened the beard); the tracked face
outline must always stay opaque (dark beard on a dark cupboard was cut off). Check the jaw at 100% before sending.
`plate.py` built `bg.png` / `fg.png` / `fgm.png` once.

## higgsfield/ (v3: AI relight, new clothes, hair and room)
Seedance 2.6 `video_edit`, 720p, 7 credits per second (10 s = 70, 2026-12-24). Result: `videos/studio-ayman-v3.mp4`.
Facial proportions stayed within 2% of the source. Known faults, fixed by `lm.py` then `fix.py`: output runs about 2% fast
(fit the drift from landmarks, speed the original audio by the same factor), violet lens glare, a stray object at the frame edge.
