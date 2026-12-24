# studio-composite
Puts the creator's real footage (face untouched) into the anime studio set. Free, no AI regeneration.
Used for `videos/studio-ayman-v1.mp4`. Scripts expect a work folder with `comp/` (these files) and `dl/rvm.onnx`
(RobustVideoMatting v1.0.0 `rvm_resnet50_fp32.onnx`, GitHub release); `pip install onnxruntime opencv-python-headless`.
1. Trim the clip to 720x1280, 30 fps. 2. `matte.py in.mp4 comp/a.mkv`. 3. `comp.py in.mp4 comp/a.mkv out.mp4 START END`
(video only, run 4 frame ranges in parallel), then join and mux the cleaned audio at -14 LUFS.
`plate.py` built `bg.png` / `fg.png` / `fgm.png` once; not needed again for this set. Placement is matrix `M` in `comp.py`.
