# Jab-a-Mole V2 (test version)

The new courtyard look from the owner's build kit (2026-12-02), built as a copy. The original game in `source/jab/` and `/jab-a-mole/` is kept unchanged for reference.

- Edit `source/jab-v2/jab2.src.html`, then run `python3 source/jab-v2/build.py`. It writes `jab-a-mole-v2/index.html` and copies the pictures and the opening video beside it.
- New art lives in `source/jab-v2/assets/`. The ninja and Grandma come from `source/assets/` (the owner's originals, unchanged).
- Same game rules, speeds and body reader as the original. Differences: the mirror fades into the courtyard during play, gloves follow the hands, the first ninja waits on the door side until it is hit, wooden taps and ink puff on hits, a rare time-card gag on the Play Again screen (8% after the second game, once a session; force it with `#test-egg`).
- Kai speaks only in Ayla's ElevenLabs voice through the Supabase function `kai-voice` (quiet anonymous sign-in, line text only). If it can't be reached, captions only: the browser voice is never used.
- Framing is waist up (head to belt), close enough to see the screen, never close enough to touch it (torso length over 0.45 of the picture = too close).
- A waist-up outline shows during setup: white while finding the child, green when the spot is right, red when too close.
- The first ninja of each game stays up until it is hit.
- Not included: family sign-in, profiles, dojo leaderboard, live voice conversation (the kit assumed the Kai Launch app).
- Test sessions save to `prototype_test_sessions` with look `JAB2`.
