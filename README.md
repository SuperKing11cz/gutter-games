# Gutter Games
Twelve daft webcam party games for 1 to 4 players on one screen. Rivals fill the empty places.

Run locally: `python -m http.server 8000` in this folder, then open http://localhost:8000 (the camera needs localhost or https).
On a phone, prop it up in landscape or tap "Play sideways". The phone needs https.

Play a party of 5, 8 or all 12 games, or just one. Places score 10, 7, 4 and 2 points, the last game counts double, and the champion gets the prize ceremony. Raise a hand to move on. Keyboards work too (arrows or WASD).

To add a game, copy a file in `js/games/`, add its script tag to `index.html`, and it joins the party. `HANDOFF.md` explains the code.

`vendor/` holds MediaPipe Tasks Vision 0.10.14 and the pose_landmarker_lite model. `kart/audio/race.mp3` was supplied by the owner; check you hold the rights before sharing publicly.
