Style frames for the "size of the universe" video, drawn only with code (Canvas 2D).
Run: `node shot.cjs ABC` (writes A.png, B.png, C.png to previews/).
Land shapes: Natural Earth via world-atlas (public domain data, ISC package); topojson-client (ISC).

## The finished video (`video/src/cosmos/`, composition `CosmosReel`)

Everything is made by code: no generated images, no stock footage, no recorded sounds.

- `node textures.cjs` draws the Earth map, clouds, galaxy and galaxy sprites into `video/public/cosmos/`.
- `python3 sound.py` (numpy + ffmpeg) synthesises the soundtrack into `video/public/cosmos/mix.m4a` (-14 LUFS).
- `video/src/cosmos/timeline.json` holds every time in seconds; picture and sound both read it. After changing it, run
  `sound.py` again.
- Render: `cd video && npx remotion render CosmosReel ../videos/cosmos-v<N>.mp4`

Numbers used: Milky Way 100,000 light-years; Earth 12,742 km; visible universe 93 billion light-years; IC 1101
1.7 million light-years. From these: 74 trillion Earths across the galaxy; galaxy at Earth size -> Earth 0.17 micron;
universe at Earth size -> galaxy 13.7 m, Earth smaller than an atom.
