# Strike-a-Mole (test version, was Jab-a-Mole V2)

The courtyard look from the owner's build kit (2026-12-02), built as a copy, then renamed Strike-a-Mole the same day: either hand, any strike. The original Jab-a-Mole in `source/jab/` and `/jab-a-mole/` is kept unchanged for reference.

- Edit `source/strike/strike.src.html`, then run `python3 source/strike/build.py`. It writes `strike-a-mole/index.html`, copies the pictures and videos beside it, and writes `jab-a-mole-v2/index.html`, which forwards the old V2 link.
- New art lives in `source/strike/assets/`. `opening-start.jpg` (first frame, no ninja) is cut from the kit's `opening.mp4`. On the start screen Kai blinks, lifts her eyebrows and her mask moves while she talks: pieces of that picture redrawn on a canvas (`drawFace`). Opening order: whisper, then the video (ninja pops out and leaves), then "Come on. Let's go get him." The ninja and Grandma come from `source/assets/` (the owner's originals, unchanged). Grandma shows as her face only, no frame.
- Same speeds and body reader as the original. Differences: either hand scores; the mirror fades into the courtyard during play and gloves follow the hands; the first ninja waits on the door side until it is hit; spots are picked by height (high 45% with some straight above the head, middle 35%, low 20%); wooden taps and ink puff on hits; the time-card gag plays on the Play Again screen after the second game, once a session (force with `#test-egg`).
- Kai speaks only in Ayla's ElevenLabs voice through the Supabase function `kai-voice` (quiet anonymous sign-in, line text only). If it can't be reached, captions only: the browser voice is never used.
- The child can say their name (Chrome's own speech recognition, asked for when they tap to hear Kai) or type it. Listening problems are saved with the session under settings.intro.
- Falling leaves are drawn leaf shapes (maple and plain) that tumble as they fall.
- Framing is waist up (head to belt) inside an outline: white while finding, green when right, red when too close (torso over 0.45 of the picture height). Kai hints once if there's no room above the head; it never blocks.
- Not included: family sign-in, profiles, dojo leaderboard, live voice conversation.
- Test sessions save to `prototype_test_sessions` with look `STRIKE` (earlier V2 runs: `JAB2`).
